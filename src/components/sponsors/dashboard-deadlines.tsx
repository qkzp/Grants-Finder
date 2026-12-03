import Link from "next/link";
import { formatDate, shownTitle } from "@/lib/sponsors/labels";
import styles from "./dashboard-home.module.css";
import type { GrantDeadline } from "./dashboard-queries";

const AHEAD_DAYS = 90;
const SHOWN = 5;
const SOON_DAYS = 14;

function when(days: number) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  return days > 0 ? `In ${days} days` : `${-days} days ago`;
}

function Items({ items }: { items: GrantDeadline[] }) {
  return (
    <ul className="list">
      {items.map((g) => (
        <li key={g.id + g.what}>
          <div className="row">
            <strong className="num">{g.what} {formatDate(g.due)}</strong>
            <span className={`push small ${g.days < 0 ? styles.passed : g.days <= SOON_DAYS ? styles.soon : "muted"}`}>
              {when(g.days)}
            </span>
          </div>
          <Link href={`/sponsors/money/${g.id}`}>{g.name}{shownTitle(g.title) ? `: ${shownTitle(g.title)}` : ""}</Link>
        </li>
      ))}
    </ul>
  );
}

/** Nothing is shown until at least one record has a date that matters. */
export function GrantDeadlines({ deadlines }: { deadlines: GrantDeadline[] }) {
  if (deadlines.length === 0) return null;
  const upcoming = deadlines.filter((g) => g.days >= 0 && g.days <= AHEAD_DAYS);
  const later = deadlines.filter((g) => g.days > AHEAD_DAYS);
  // Most recently passed first.
  const passed = deadlines.filter((g) => g.days < 0).reverse();

  return (
    <section aria-labelledby="deadlines-heading">
      <div className="title-row">
        <h2 id="deadlines-heading">Grant deadlines</h2>
        <Link className="small" href="/sponsors/money?kind=grant">All grants</Link>
      </div>
      {passed.length > 0 && (
        <details>
          <summary className={styles.passed}>
            {passed.length === 1 ? "1 date" : `${passed.length} dates`} passed in the last 60 days
          </summary>
          <p className="small muted">Open each one to check it and update where it stands.</p>
          <Items items={passed} />
        </details>
      )}
      {upcoming.length === 0 ? (
        <p className="muted">Nothing due in the next {AHEAD_DAYS} days.</p>
      ) : (
        <Items items={upcoming.slice(0, SHOWN)} />
      )}
      {upcoming.length > SHOWN && (
        <details>
          <summary>Show {upcoming.length - SHOWN} more due in the next {AHEAD_DAYS} days</summary>
          <Items items={upcoming.slice(SHOWN)} />
        </details>
      )}
      {later.length > 0 && (
        <p className="small muted">
          {later.length === 1 ? "1 more date is" : `${later.length} more dates are`} further out. The first of these is {formatDate(later[0].due)}.
        </p>
      )}
    </section>
  );
}
