// Which date matters next on a sponsorship or grant, judged against the group's own "today".
import { formatDate } from "@/lib/sponsors/labels";
import type { AwardRow } from "@/lib/sponsors/queries";

/** Matches how far ahead the dashboard looks. */
export const SOON_DAYS = 30;

export interface Deadline {
  date: string;
  state: "overdue" | "soon" | "later";
  text: string;
}

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** Apply-by counts while waiting, report-due once committed. Dates are YYYY-MM-DD. */
export function nextDeadline(a: Pick<AwardRow, "stage" | "apply_by" | "report_due">, today: string): Deadline | null {
  const applying = a.stage === "proposed";
  const date = applying ? a.apply_by : a.stage === "committed" ? a.report_due : null;
  if (!date) return null;
  const left = days(today, date);
  const on = formatDate(date);
  const count = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
  if (left < 0) {
    return { date, state: "overdue", text: `${applying ? "Apply-by date passed" : "Report overdue"}: ${on} (${count(-left)} ago)` };
  }
  const soon = left <= SOON_DAYS;
  const when = left === 0 ? "today" : left === 1 ? "tomorrow" : `in ${count(left)}`;
  return {
    date,
    state: soon ? "soon" : "later",
    text: `${applying ? "Apply by" : "Report due"} ${on}${soon ? ` (${when})` : ""}`,
  };
}
