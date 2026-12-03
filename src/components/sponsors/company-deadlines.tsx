// Grant dates on the company screens. Same rule as the home screen: "apply by" matters while
// waiting, "report due" once committed.
import Link from "next/link";
import { formatDate, KIND_LABEL, shownTitle } from "@/lib/sponsors/labels";
import type { AwardRow } from "@/lib/sponsors/queries";

export function deadlineOf(a: AwardRow): { what: string; due: string } | null {
  if (a.stage === "proposed" && a.apply_by) return { what: "Apply by", due: a.apply_by };
  if (a.stage === "committed" && a.report_due) return { what: "Report due", due: a.report_due };
  return null;
}

export function Deadline({ award, today }: { award: AwardRow; today: string }) {
  const d = deadlineOf(award);
  if (!d) return null;
  return <strong className="small">{d.what} {formatDate(d.due)}{d.due < today ? " (date passed)" : ""}</strong>;
}

/** For the top of the company page: the next date still ahead. */
export function NextDeadline({ awards, today }: { awards: AwardRow[]; today: string }) {
  const [next] = awards
    .flatMap((a) => {
      const d = deadlineOf(a);
      return d && d.due >= today ? [{ ...d, a }] : [];
    })
    .sort((x, y) => x.due.localeCompare(y.due));
  if (!next) return null;
  return (
    <p>
      <strong>{next.what} {formatDate(next.due)}</strong>:{" "}
      <Link href={`/sponsors/money/${next.a.id}`}>{shownTitle(next.a.title) || KIND_LABEL[next.a.kind]}</Link>
    </p>
  );
}
