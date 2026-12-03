import Link from "next/link";
import type { Duplicate } from "@/lib/sponsors/duplicates";
import { formatDate } from "@/lib/sponsors/labels";
import { ClaimTag, StatusChip } from "./bits";

export function DuplicateList({ items }: { items: Duplicate[] }) {
  return (
    <ul className="list">
      {items.map((d) => (
        <li key={d.id}>
          <div className="row">
            <Link href={`/sponsors/companies/${d.id}`}><strong>{d.name}</strong></Link>
            <StatusChip status={d.status} />
            <span className="push muted small">
              {d.level === "match" ? "Match" : "Possible match"}: {d.reasons.join(", ").toLowerCase()}
            </span>
          </div>
          <div className="row">
            <ClaimTag by={d.claimedBy} at={d.claimedAt} />
            <span className="small">
              {d.lastBy ? `Last contact: ${d.lastBy}, ${formatDate(d.lastOn)}` : "No contact logged yet"}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
