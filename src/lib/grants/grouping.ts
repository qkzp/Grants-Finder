/**
 * Deadline grouping and row "when" copy for the results list. Pure and client-safe.
 * Reads the server-computed GrantDTO.status / daysUntilDue; never looks at the clock.
 */
import { formatDisplayDate } from "./dates";
import { describeDueIn } from "./status";
import type { GrantDTO, SortOption } from "./types";

/** "This week" is 0..WEEK_DAYS days away; "Next 30 days" runs on to MONTH_DAYS. */
export const WEEK_DAYS = 7;
export const MONTH_DAYS = 30;

export const GROUP_IDS = ["week", "month", "later", "undated", "closed"] as const;
export type GroupId = (typeof GROUP_IDS)[number];

export const GROUP_LABELS: Record<GroupId, string> = {
  week: "This week",
  month: "Next 30 days",
  later: "Later",
  undated: "No deadline posted",
  closed: "Closed",
};

/** Rows shown before "Show more", and added by each press. */
export const GROUP_PAGE = 8;
export const FLAT_PAGE = 20;

export function groupIdOf(grant: Pick<GrantDTO, "status" | "daysUntilDue">): GroupId {
  const days = grant.daysUntilDue;
  if (grant.status === "CLOSED" || (days !== null && days < 0)) return "closed";
  if (days === null) return "undated";
  if (days <= WEEK_DAYS) return "week";
  if (days <= MONTH_DAYS) return "month";
  return "later";
}

export interface GrantGroup<T> {
  id: GroupId;
  label: string;
  grants: T[];
}

/** Non-empty groups in deadline order; the incoming (server) order is kept inside each group. */
export function groupGrants<T extends Pick<GrantDTO, "status" | "daysUntilDue">>(
  grants: readonly T[],
): GrantGroup<T>[] {
  const buckets: Record<GroupId, T[]> = { week: [], month: [], later: [], undated: [], closed: [] };
  for (const grant of grants) buckets[groupIdOf(grant)].push(grant);
  return GROUP_IDS.filter((id) => buckets[id].length > 0).map((id) => ({
    id,
    label: GROUP_LABELS[id],
    grants: buckets[id],
  }));
}

/** Changes whenever the listed grants, their order or the sort change; resets "Show more". */
export function resultSetKey(grants: readonly Pick<GrantDTO, "id">[], sort: SortOption): string {
  return `${sort}:${grants.map((g) => g.id).join(",")}`;
}

export interface WhenLabel {
  primary: string;
  secondary: string | null;
  /** "urgent": due this week. "soon": due within 30 days. "muted": closed or no date to act on. */
  tone: "urgent" | "soon" | "normal" | "muted";
}

type WhenFields = Pick<GrantDTO, "status" | "daysUntilDue" | "dueDate" | "openDate" | "frequency">;

export function describeWhen(grant: WhenFields): WhenLabel {
  const group = groupIdOf(grant);
  const due = formatDisplayDate(grant.dueDate);
  const opens =
    grant.status !== "OPENS_SOON"
      ? null
      : grant.openDate
        ? `Opens ${formatDisplayDate(grant.openDate)}`
        : "Not open yet";

  if (group === "closed") return { primary: "Closed", secondary: due, tone: "muted" };

  if (group === "undated") {
    if (opens) return { primary: opens, secondary: "No deadline posted", tone: "normal" };
    if (grant.status === "DATES_UNANNOUNCED") {
      return { primary: "Dates not announced", secondary: null, tone: "muted" };
    }
    if (grant.frequency === "ROLLING") return { primary: "Rolling", secondary: "Apply anytime", tone: "normal" };
    return { primary: "Open now", secondary: "No deadline posted", tone: "normal" };
  }

  const relative = describeDueIn(grant.daysUntilDue) ?? "";
  // Far-off deadlines read better as a date; near ones as a countdown.
  const [primary, detail] =
    group === "later" && due ? [`Due ${due}`, relative.replace(/^Due /, "")] : [relative, due];
  return {
    primary,
    secondary: [detail, opens].filter(Boolean).join(" · ") || null,
    tone: group === "week" ? "urgent" : group === "month" ? "soon" : "normal",
  };
}
