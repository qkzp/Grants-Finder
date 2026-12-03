// Read-only queries used only by the dashboard.
import type { Queryable } from "@/lib/sponsors/db";

export interface GrantDeadline {
  id: string; name: string; title: string; what: "Apply by" | "Report due"; due: string;
  /** Days from today in the group's time zone. Negative once the date has passed. */
  days: number;
}

/** Apply-by dates still waiting and report dates on committed money, from 60 days ago onward, soonest first. */
export async function grantDeadlines(q: Queryable, today: string) {
  return q.query<GrantDeadline>(
    `select a.id, o.name, a.title, d.what, d.due::text, (d.due - $1::date)::float8 as days
       from awards a join organizations o on o.id = a.organization_id
       cross join lateral (values ('Apply by', case when a.stage = 'proposed' then a.apply_by end),
                                  ('Report due', case when a.stage = 'committed' then a.report_due end)) d(what, due)
      where d.due >= $1::date - 60
      order by d.due, o.name_key, a.id`,
    [today],
  );
}
