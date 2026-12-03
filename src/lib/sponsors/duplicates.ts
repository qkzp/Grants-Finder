// "Has anyone already contacted or claimed this business?"
import type { Queryable } from "./db";
import { domainOf, normalizeEmail, normalizeName } from "./match";
import type { Status } from "./labels";

export interface DuplicateQuery {
  name?: string;
  website?: string;
  email?: string;
  contactName?: string;
  /** Also match fragments of names, for the search box. */
  partial?: boolean;
}

export interface Duplicate {
  id: string;
  name: string;
  domain: string | null;
  status: Status;
  level: "match" | "possible";
  reasons: string[];
  claimedBy: string | null;
  claimedById: string | null;
  claimedAt: string | null;
  lastBy: string | null;
  lastOn: string | null;
}

/** Turns whatever was typed into the search box into something to match on. */
export function parseSearch(input: string): DuplicateQuery {
  const text = input.trim();
  const email = text.includes("@") ? normalizeEmail(text) : null;
  if (email) return { email };
  if (!/\s/.test(text) && text.includes(".") && domainOf(text)) return { website: text, name: text };
  return { name: text, contactName: text, partial: true };
}

export async function findDuplicates(q: Queryable, input: DuplicateQuery): Promise<Duplicate[]> {
  const found = new Map<string, { level: "match" | "possible"; reasons: Set<string> }>();
  const add = (rows: { id: string }[], level: "match" | "possible", reason: string) => {
    for (const { id } of rows) {
      const hit = found.get(id) ?? { level, reasons: new Set<string>() };
      if (level === "match") hit.level = "match";
      hit.reasons.add(reason);
      found.set(id, hit);
    }
  };

  const nameKey = normalizeName(input.name ?? "");
  if (nameKey) {
    const compact = nameKey.replace(/ /g, "");
    add(
      await q.query("select id from organizations where name_key = $1 or replace(name_key, ' ', '') = $2", [nameKey, compact]),
      "match", "Same company name",
    );
    // name_key holds only letters, digits and spaces, so it is safe inside LIKE.
    add(
      await q.query(
        `select id from organizations
          where name_key <> $1 and replace(name_key, ' ', '') <> $2
            and (similarity(name_key, $1) >= 0.45
                 or name_key like $1 || ' %'
                 or $1 like name_key || ' %'
                 or ($3 and length($1) >= 3 and name_key like '%' || $1 || '%'))
          order by similarity(name_key, $1) desc limit 15`,
        [nameKey, compact, !!input.partial],
      ),
      "possible", "Similar company name",
    );
  }

  const email = input.email ? normalizeEmail(input.email) : null;
  if (email) {
    add(await q.query("select organization_id as id from contacts where email = $1", [email]), "match", "Same email address");
  }

  const domains = [...new Set([domainOf(input.website ?? ""), email ? domainOf(email) : null].filter(Boolean))] as string[];
  if (domains.length) {
    add(
      await q.query(
        `select id from organizations where domain = any($1::text[])
         union select organization_id from contacts where email_domain = any($1::text[])`,
        [domains],
      ),
      "match", "Same website or email domain",
    );
  }

  const contactKey = normalizeName(input.contactName ?? "");
  if (contactKey.length >= 3) {
    add(
      await q.query(
        `select organization_id as id from contacts
          where name_key = $1 or similarity(name_key, $1) >= 0.6
             or ($2 and (name_key like $1 || ' %' or name_key like '% ' || $1))
          limit 15`,
        [contactKey, !!input.partial],
      ),
      "possible", "Contact with a matching name",
    );
  }

  if (!found.size) return [];
  const rows = await describeOrganizations(q, [...found.keys()]);
  return rows
    .map((r) => ({ ...r, level: found.get(r.id)!.level, reasons: [...found.get(r.id)!.reasons] }))
    .sort((a, b) => (a.level === b.level ? a.name.localeCompare(b.name) : a.level === "match" ? -1 : 1))
    .slice(0, 20);
}

/** Who holds each organization and who last touched it. */
export async function describeOrganizations(q: Queryable, ids: string[]) {
  return q.query<Omit<Duplicate, "level" | "reasons">>(
    `select o.id, o.name, o.domain, o.status,
            u.name as "claimedBy", u.id as "claimedById", local_date(c.claimed_at)::text as "claimedAt",
            l.who as "lastBy", l.occurred_on::text as "lastOn"
       from organizations o
       left join claims c on c.organization_id = o.id and c.released_at is null
       left join "user" u on u.id = c.user_id
       left join lateral (
         select coalesce(t.contacted_by_name, m.name) as who, t.occurred_on
           from outreach t join "user" m on m.id = t.recorded_by
          where t.organization_id = o.id and t.status <> 'planned'
          order by t.occurred_on desc nulls last, t.created_at desc limit 1
       ) l on true
      where o.id = any($1::uuid[])`,
    [ids],
  );
}
