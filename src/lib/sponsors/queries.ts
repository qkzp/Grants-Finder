// Read-only queries behind the screens. Money columns are returned as numbers of cents.
import type { Queryable } from "./db";
import { normalizeName } from "./match";
import { STATUSES, type Status } from "./labels";

export async function getSettings(q: Queryable) {
  const [row] = await q.query<{ group_name: string; currency: string; time_zone: string; today: string }>(
    "select group_name, currency, time_zone, (now() at time zone time_zone)::date::text as today from settings",
  );
  return row;
}

export async function dashboard(q: Queryable, season: string) {
  const [money] = await q.query<{ pledged: number; received: number; outstanding: number; asked: number }>(
    `with a as (
       select a.stage, a.pledged_cents, coalesce((select sum(amount_cents) from payments p where p.award_id = a.id), 0) as received
         from awards a where ($1 = '' or a.season = $1))
     select coalesce(sum(pledged_cents) filter (where stage = 'committed'), 0)::float8 as pledged,
            coalesce(sum(received), 0)::float8 as received,
            coalesce(sum(greatest(pledged_cents - received, 0)) filter (where stage = 'committed'), 0)::float8 as outstanding,
            coalesce(sum(pledged_cents) filter (where stage = 'proposed'), 0)::float8 as asked
       from a`,
    [season],
  );

  const counts = await q.query<{ status: Status; n: number }>("select status, count(*)::float8 as n from organizations group by status");
  const statusCounts = Object.fromEntries(STATUSES.map((s) => [s, counts.find((c) => c.status === s)?.n ?? 0])) as Record<Status, number>;

  const sponsors = await sponsorsByTier(q, season);
  const followUps = await q.query<{ id: string; name: string; follow_up_on: string; status: Status; claimedBy: string | null }>(
    `select o.id, o.name, o.follow_up_on::text, o.status, u.name as "claimedBy"
       from organizations o
       left join claims c on c.organization_id = o.id and c.released_at is null
       left join "user" u on u.id = c.user_id
      where o.follow_up_on <= (select (now() at time zone time_zone)::date + 7 from settings) and o.status <> 'declined'
      order by o.follow_up_on limit 50`,
  );
  const grantDates = await q.query<{ id: string; name: string; title: string; what: string; due: string }>(
    `select a.id, o.name, a.title, d.what, d.due::text
       from awards a join organizations o on o.id = a.organization_id
       cross join lateral (values ('Apply by', case when a.stage = 'proposed' then a.apply_by end),
                                  ('Report due', case when a.stage = 'committed' then a.report_due end)) d(what, due)
      where d.due <= (select (now() at time zone time_zone)::date + 30 from settings)
        and d.due >= (select (now() at time zone time_zone)::date - 60 from settings)
      order by d.due limit 20`,
  );
  return { money, statusCounts, sponsors, followUps, grantDates };
}

export async function seasons(q: Queryable): Promise<string[]> {
  return (await q.query<{ season: string }>("select distinct season from awards where season <> '' order by season desc")).map((r) => r.season);
}

/** A sponsor's tier uses the larger of pledged and received, unless an admin picked one. */
export async function sponsorsByTier(q: Queryable, season: string) {
  const rows = await q.query<{ id: string; name: string; amount: number; tierId: string | null; tierName: string | null; min: number | null }>(
    `with s as (
       select a.organization_id,
              greatest(sum(a.pledged_cents), sum(coalesce((select sum(amount_cents) from payments p where p.award_id = a.id), 0))) as amount,
              (array_agg(a.tier_override_id order by a.updated_at desc) filter (where a.tier_override_id is not null))[1] as override_id
         from awards a
        where a.stage = 'committed' and a.kind = 'sponsorship' and ($1 = '' or a.season = $1)
        group by a.organization_id)
     select o.id, o.name, s.amount::float8 as amount, t.id as "tierId", t.name as "tierName", t.min_amount_cents::float8 as min
       from s join organizations o on o.id = s.organization_id
       left join lateral (
         select * from tiers t
          where case when s.override_id is not null then t.id = s.override_id else t.min_amount_cents <= s.amount end
          order by t.min_amount_cents desc limit 1) t on true
      order by t.min_amount_cents desc nulls last, s.amount desc, o.name`,
    [season],
  );
  const tiers = await q.query<{ id: string; name: string; min: number }>(
    "select id, name, min_amount_cents::float8 as min from tiers order by min_amount_cents desc",
  );
  const groups = tiers.map((t) => ({ name: t.name, sponsors: rows.filter((r) => r.tierId === t.id) }));
  const none = rows.filter((r) => !r.tierId);
  if (none.length) groups.push({ name: "No tier", sponsors: none });
  return groups;
}

export const PAGE_SIZE = 50;

export async function listOrganizations(
  q: Queryable, f: { search: string; status: string; owner: string; userId: string; page: number },
) {
  const key = normalizeName(f.search);
  const raw = f.search.trim().toLowerCase().replace(/[\\%_]/g, "\\$&");
  const rows = await q.query<{
    id: string; name: string; domain: string | null; status: Status; follow_up_on: string | null;
    claimedBy: string | null; lastOn: string | null; total: number;
  }>(
    `select o.id, o.name, o.domain, o.status, o.follow_up_on::text, u.name as "claimedBy",
            (select max(occurred_on)::text from outreach t where t.organization_id = o.id) as "lastOn",
            (count(*) over ())::float8 as total
       from organizations o
       left join claims c on c.organization_id = o.id and c.released_at is null
       left join "user" u on u.id = c.user_id
      where ($1 = '' or ($2 <> '' and o.name_key like '%' || $2 || '%') or o.domain like '%' || $1 || '%'
             or exists (select 1 from contacts k where k.organization_id = o.id
                         and (k.email like '%' || $1 || '%' or ($2 <> '' and k.name_key like '%' || $2 || '%'))))
        and ($3 = '' or o.status::text = $3)
        and ($4 = '' or ($4 = 'mine' and c.user_id = $5) or ($4 = 'unclaimed' and c.id is null))
      order by o.name_key, o.id limit ${PAGE_SIZE} offset $6`,
    [raw, key, f.status, f.owner, f.userId, (f.page - 1) * PAGE_SIZE],
  );
  return { rows, total: rows[0]?.total ?? 0 };
}

export async function organizationDetail(q: Queryable, id: string) {
  const [org] = await q.query<{
    id: string; name: string; website: string; domain: string | null; notes: string; status: Status;
    follow_up_on: string | null; created_at: string; createdBy: string;
  }>(
    `select o.id, o.name, o.website, o.domain, o.notes, o.status, o.follow_up_on::text, local_date(o.created_at)::text as created_at, u.name as "createdBy"
       from organizations o join "user" u on u.id = o.created_by where o.id = $1`,
    [id],
  );
  if (!org) return null;
  const contacts = await q.query<{ id: string; name: string; email: string | null; phone: string; title: string }>(
    "select id, name, email, phone, title from contacts where organization_id = $1 order by created_at",
    [id],
  );
  const history = await q.query<{
    id: string; who: string; occurred_on: string | null; channel: "email"; status: Status; note: string;
    contact: string | null; email_id: string | null;
  }>(
    `select t.id, coalesce(t.contacted_by_name, u.name) as who, t.occurred_on::text, t.channel, t.status, t.note,
            coalesce(nullif(k.name, ''), k.email) as contact, t.email_id
       from outreach t join "user" u on u.id = t.recorded_by left join contacts k on k.id = t.contact_id
      where t.organization_id = $1 order by t.occurred_on desc nulls last, t.created_at desc`,
    [id],
  );
  const awards = await listAwards(q, { organizationId: id });
  return { org, contacts, history, awards };
}

export interface AwardRow {
  id: string; organization_id: string; orgName: string; kind: "sponsorship" | "grant"; title: string; season: string;
  stage: "proposed" | "committed" | "declined"; pledged: number; received: number; in_kind: string;
  tier_override_id: string | null; apply_by: string | null; report_due: string | null; notes: string;
}

export async function listAwards(
  q: Queryable, f: { organizationId?: string; id?: string; kind?: string; stage?: string; season?: string },
) {
  return q.query<AwardRow>(
    `select a.id, a.organization_id, o.name as "orgName", a.kind, a.title, a.season, a.stage, a.pledged_cents::float8 as pledged,
            coalesce((select sum(amount_cents) from payments p where p.award_id = a.id), 0)::float8 as received,
            a.in_kind, a.tier_override_id, a.apply_by::text, a.report_due::text, a.notes
       from awards a join organizations o on o.id = a.organization_id
      where ($1::uuid is null or a.organization_id = $1) and ($2::uuid is null or a.id = $2)
        and ($3 = '' or a.kind::text = $3) and ($4 = '' or a.stage::text = $4) and ($5 = '' or a.season = $5)
      order by a.updated_at desc limit 500`,
    [f.organizationId ?? null, f.id ?? null, f.kind ?? "", f.stage ?? "", f.season ?? ""],
  );
}

export async function paymentsFor(q: Queryable, awardId: string) {
  return q.query<{ id: string; amount: number; received_on: string | null; method: string; note: string; recordedBy: string }>(
    `select p.id, p.amount_cents::float8 as amount, p.received_on::text, p.method, p.note, u.name as "recordedBy"
       from payments p join "user" u on u.id = p.recorded_by where p.award_id = $1 order by p.received_on desc nulls last, p.created_at desc`,
    [awardId],
  );
}

export async function listTiers(q: Queryable) {
  return q.query<{ id: string; name: string; min: number }>(
    "select id, name, min_amount_cents::float8 as min from tiers order by min_amount_cents desc",
  );
}
