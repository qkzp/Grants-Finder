import { formatDate, STATUS_LABEL, type Status } from "@/lib/sponsors/labels";

export function StatusChip({ status }: { status: Status }) {
  return <span className={`status ${status}`}>{STATUS_LABEL[status]}</span>;
}

export function ClaimTag({ by, at }: { by: string | null; at?: string | null }) {
  if (!by) return <span className="tag free">Not claimed</span>;
  return <span className="tag">Claimed by {by}{at ? `, ${formatDate(at)}` : ""}</span>;
}
