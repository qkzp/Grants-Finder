// Logging emails that a member chose to send in, and filing them under a company.
import { createHash } from "node:crypto";
import PostalMime from "postal-mime";
import { audit, type Actor } from "./actor";
import type { Db, Queryable } from "./db";
import { UserError } from "./errors";
import { domainOf, normalizeEmail } from "./match";
import { claimIfFree } from "./orgs";

export interface IncomingEmail {
  messageId?: string;
  source: "forwarded" | "pasted";
  from: string;
  to: string[];
  cc?: string[];
  subject: string;
  text: string;
  sentAt?: Date;
}

const MAX_BODY = 100_000;

export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?(?:<\/\1>|$)/gi, " ") // unclosed: drops the rest, as browsers do
    .replace(/<(br|\/p|\/div|\/tr|\/li)[^<>]*>/gi, "\n")
    .replace(/<[^<>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .trim();
}

export async function parseEml(data: ArrayBuffer): Promise<IncomingEmail> {
  const mail = await PostalMime.parse(data);
  const addresses = (list?: { address?: string }[]) => (list ?? []).map((a) => a.address ?? "").filter(Boolean);
  const sent = mail.date ? new Date(mail.date) : undefined;
  return {
    messageId: mail.messageId,
    source: "pasted",
    from: mail.from?.address ?? "",
    to: addresses(mail.to),
    cc: addresses(mail.cc),
    subject: mail.subject ?? "",
    text: mail.text ?? htmlToText(mail.html ?? ""),
    sentAt: sent && !Number.isNaN(sent.getTime()) ? sent : undefined,
  };
}

/** Addresses in "From:" and "To:" lines that mail apps copy into the body when forwarding. */
function forwardedHeaders(text: string) {
  const from: string[] = [];
  const to: string[] = [];
  for (const m of text.matchAll(/^[>* 	 ]*(from|to|cc):\*?\s*(.*)$/gim)) {
    for (const part of m[2].split(/[,;]/)) {
      const address = normalizeEmail(part);
      if (address) (m[1].toLowerCase() === "from" ? from : to).push(address);
    }
  }
  return { from, to };
}

export async function memberByAddress(q: Queryable, address: string): Promise<{ id: string } | undefined> {
  const [row] = await q.query<{ id: string }>(
    `select u.id from "user" u
      where u.status = 'approved' and (lower(u.email) = $1 or exists (select 1 from member_aliases a where a.user_id = u.id and a.email = $1))`,
    [address],
  );
  return row;
}

async function matchOrganization(q: Queryable, email: IncomingEmail) {
  const members = new Set(
    (await q.query<{ email: string }>(`select lower(email) as email from "user" union select email from member_aliases`)).map((r) => r.email),
  );
  const tracker = normalizeEmail(process.env.INBOUND_ADDRESS ?? "")?.split("@")[1];
  const clean = (list: string[]) =>
    [...new Set(list.map((a) => normalizeEmail(a)).filter((a): a is string => !!a))]
      .filter((a) => !members.has(a) && !(tracker && a.endsWith(`@${tracker}`)));

  const forwarded = forwardedHeaders(email.text);
  const senders = clean([email.from, ...forwarded.from]);
  const external = clean([email.from, ...email.to, ...(email.cc ?? []), ...forwarded.from, ...forwarded.to]);
  if (!external.length) return null;

  let hits = await q.query<{ organization_id: string; address: string }>(
    "select organization_id, email as address from contacts where email = any($1::text[])",
    [external],
  );
  if (!hits.length) {
    const byDomain = external.map((a) => ({ a, d: domainOf(a) })).filter((x) => x.d);
    hits = await q.query(
      `select x.id as organization_id, d.address
         from unnest($1::text[], $2::text[]) as d(address, domain)
         join (select id, domain from organizations union select organization_id, email_domain from contacts) x on x.domain = d.domain`,
      [byDomain.map((x) => x.a), byDomain.map((x) => x.d)],
    );
  }
  const orgIds = [...new Set(hits.map((h) => h.organization_id))];
  if (orgIds.length !== 1) return null; // none, or ambiguous: a person decides

  const addresses = hits.map((h) => h.address);
  const theyWrote = addresses.some((a) => senders.includes(a));
  return { organizationId: orgIds[0], address: addresses[0], status: theyWrote ? ("replied" as const) : ("contacted" as const) };
}

/** Records the outreach entry for a filed email and moves the company's status forward, never back. */
async function applyToOrganization(
  q: Queryable, emailId: string, orgId: string, memberId: string, status: "contacted" | "replied", address: string | null,
) {
  const [contact] = await q.query<{ id: string }>("select id from contacts where organization_id = $1::uuid and email = $2", [orgId, address]);
  await q.query(
    `insert into outreach (organization_id, contact_id, email_id, recorded_by, occurred_on, channel, status, note)
     select $1::uuid, $2::uuid, id, $3, (sent_at at time zone (select time_zone from settings))::date, 'email'::outreach_channel, $4::org_status, left(subject, 300)
       from emails where id = $5::uuid`,
    [orgId, contact?.id ?? null, memberId, status, emailId],
  );
  await q.query(
    `update organizations set status = $2::org_status, updated_by = $3, updated_at = now()
      where id = $1::uuid and (status = 'planned' or ($2::org_status = 'replied' and status = 'contacted'))`,
    [orgId, status, memberId],
  );
  // Someone turned off since sending it must not end up holding the company.
  const [active] = await q.query("select 1 from \"user\" where id = $1 and status = 'approved'", [memberId]);
  if (active) await claimIfFree(q, orgId, memberId);
}

export async function ingestEmail(db: Db, memberId: string, email: IncomingEmail) {
  const text = email.text.slice(0, MAX_BODY);
  if (!text.trim() && !email.subject.trim()) throw new UserError("That email has no subject or text.");
  const messageId =
    email.messageId?.trim() ||
    "sha256:" + createHash("sha256").update([email.from, email.to.join(","), email.subject, text].join("\n")).digest("hex");

  return db.tx(async (q) => {
    const [row] = await q.query<{ id: string }>(
      `insert into emails (message_id, source, from_address, to_addresses, subject, body_text, sent_at, submitted_by)
       values ($1,$2::email_source,$3,$4,$5,$6,$7,$8) on conflict (message_id) do nothing returning id`,
      [messageId, email.source, email.from.slice(0, 320), [...email.to, ...(email.cc ?? [])].slice(0, 50),
        email.subject.slice(0, 500), text, email.sentAt ?? new Date(), memberId],
    );
    if (!row) return { duplicate: true as const };
    const match = await matchOrganization(q, { ...email, text });
    if (match) {
      await q.query("update emails set organization_id = $2::uuid where id = $1::uuid", [row.id, match.organizationId]);
      await applyToOrganization(q, row.id, match.organizationId, memberId, match.status, match.address);
    }
    await audit(q, memberId, "create", "email", row.id, { source: email.source, filed: !!match });
    return { id: row.id, organizationId: match?.organizationId ?? null };
  });
}

export async function fileEmail(db: Db, actor: Actor, emailId: string, orgId: string, status: "contacted" | "replied") {
  await db.tx(async (q) => {
    const [email] = await q.query<{ submitted_by: string; from_address: string }>(
      "update emails set organization_id = $2::uuid where id = $1::uuid and organization_id is null returning submitted_by, from_address",
      [emailId, orgId],
    );
    if (!email) throw new UserError("Someone already filed or deleted this email.");
    await applyToOrganization(q, emailId, orgId, email.submitted_by, status, normalizeEmail(email.from_address));
    await audit(q, actor.id, "file", "email", emailId, { organizationId: orgId });
  });
}

export async function deleteEmail(db: Db, actor: Actor, emailId: string) {
  await db.tx(async (q) => {
    const rows = await q.query("delete from emails where id = $1::uuid and (submitted_by = $2 or $3) returning id", [
      emailId, actor.id, actor.role === "admin",
    ]);
    if (!rows.length) throw new UserError("Only the person who logged it, or an admin, can delete it.");
    await audit(q, actor.id, "delete", "email", emailId);
  });
}
