import Link from "next/link";
import { nextDeadline, SOON_DAYS } from "@/components/sponsors/money-dates";
import styles from "@/components/sponsors/money-screens.module.css";
import ui from "@/components/sponsors/settings-ui.module.css";
import { sponsorDb } from "@/lib/sponsors/db";
import { KIND_LABEL, KINDS, STAGE_LABEL, STAGES, shownTitle } from "@/lib/sponsors/labels";
import { formatMoney } from "@/lib/sponsors/money";
import { getSettings, listAwards, seasons } from "@/lib/sponsors/queries";
import { requirePage } from "@/lib/session";

type Params = { kind?: string; stage?: string; season?: string; sort?: string; due?: string };

const SWITCH = [["", "All"], ["grant", "Grants"], ["sponsorship", "Sponsorships"]] as const;
const SORTS = { due: "Next date", recent: "Recently changed", name: "Company name" } as const;
/** The most listAwards returns. */
const LIMIT = 500;

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default async function MoneyList({ searchParams }: { searchParams: Promise<Params> }) {
  const user = await requirePage();
  const p = await searchParams;
  const kind = (KINDS as readonly string[]).includes(p.kind ?? "") ? p.kind! : "";
  const stage = (STAGES as readonly string[]).includes(p.stage ?? "") ? p.stage! : "";
  const season = (p.season ?? "").slice(0, 40);
  const sort = p.sort === "recent" || p.sort === "name" ? p.sort : "due";
  const due = p.due === "overdue" || p.due === "soon" ? p.due : "";
  const db = sponsorDb();
  const settings = await getSettings(db);
  const found = await listAwards(db, { kind, stage, season });
  const allSeasons = await seasons(db);
  const money = (c: number) => formatMoney(c, settings.currency);

  const dated = found.map((a) => ({ ...a, deadline: nextDeadline(a, settings.today) }));
  const count = (state: "overdue" | "soon") => dated.filter((a) => a.deadline?.state === state).length;
  const overdue = count("overdue");
  const soon = count("soon");
  // The query returns the most recently changed first.
  const rows = due ? dated.filter((a) => a.deadline?.state === due) : [...dated];
  if (sort === "name") rows.sort((a, b) => a.orgName.localeCompare(b.orgName));
  if (sort === "due") {
    // Earliest first, so overdue leads. Records with no date go last.
    rows.sort((a, b) =>
      (a.deadline?.date ?? "9999-99-99").localeCompare(b.deadline?.date ?? "9999-99-99") || a.orgName.localeCompare(b.orgName));
  }

  /** This page again with some choices changed. */
  const href = (change: Params) => {
    const next = { kind, stage, season, sort: sort === "due" ? "" : sort, due, ...change };
    const query = new URLSearchParams(Object.entries(next).filter((e): e is [string, string] => Boolean(e[1]))).toString();
    return query ? `/sponsors/money?${query}` : "/sponsors/money";
  };

  return (
    <div className={ui.stack}>
      <section className={ui.stack}>
        <h1>Sponsorships and grants</h1>
        <p className={ui.muted}>
          To add one, open its company on the <Link href="/sponsors/companies">Companies</Link> page.
        </p>
        <nav className={styles.switch} aria-label="Type">
          {SWITCH.map(([value, label]) => (
            <Link key={value} href={href({ kind: value })} aria-current={kind === value ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <form action="/sponsors/money" className={ui.fields} key={`${kind}|${stage}|${season}|${sort}`}>
          {kind && <input type="hidden" name="kind" value={kind} />}
          {due && <input type="hidden" name="due" value={due} />}
          <label>Where it stands
            <select name="stage" defaultValue={stage}>
              <option value="">Any</option>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
            </select>
          </label>
          <label>Season
            <select name="season" defaultValue={season}>
              <option value="">All</option>
              {allSeasons.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Sort by
            <select name="sort" defaultValue={sort}>
              {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <button className={`${ui.button} ${ui.quiet}`}>Apply</button>
        </form>
        {(overdue > 0 || soon > 0 || due) && (
          <div className={styles.dueLinks}>
            {(overdue > 0 || due === "overdue") && (
              <Link className={styles.late} href={href({ due: "overdue" })} aria-current={due === "overdue" ? "true" : undefined}>
                {overdue} overdue
              </Link>
            )}
            {(soon > 0 || due === "soon") && (
              <Link href={href({ due: "soon" })} aria-current={due === "soon" ? "true" : undefined}>
                {soon} due in the next {SOON_DAYS} days
              </Link>
            )}
            {due && <Link href={href({ due: "" })}>Show everything</Link>}
          </div>
        )}
        {found.length === LIMIT && (
          <p className={ui.message + " " + ui.warn} role="status">
            Only the {LIMIT} most recently changed records are listed and counted. Choose a type, stage or season to see others.
          </p>
        )}
      </section>

      {rows.length === 0 ? (
        <p className={ui.muted}>Nothing here{kind || stage || season || due ? " with these choices" : " yet"}.</p>
      ) : (
        <ul className={ui.list}>
          {rows.map((a) => (
            <li key={a.id} className={`${styles.item} ${a.deadline ? styles[a.deadline.state] : ""}`}>
              <Link href={`/sponsors/money/${a.id}`} className={styles.name}>
                {a.orgName}{shownTitle(a.title) ? `: ${shownTitle(a.title)}` : ""}
              </Link>
              {a.deadline && <span className={`${styles.deadline} ${styles[a.deadline.state]}`}>{a.deadline.text}</span>}
              <div className={ui.row}>
                <span className={`${ui.status} ${ui[a.stage]}`}>{STAGE_LABEL[a.stage]}</span>
                <span className={ui.muted}>{[KIND_LABEL[a.kind], a.season].filter(Boolean).join(", ")}</span>
                <span className={`${ui.push} ${ui.num}`}>
                  {a.stage === "committed"
                    ? `${money(a.pledged)} ${a.kind === "grant" ? "awarded" : "pledged"}, ${money(a.received)} received`
                    : a.pledged > 0 ? `${money(a.pledged)} asked` : ""}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {user.role === "admin" && (
        <section className={ui.panel}>
          <h2>Download a spreadsheet</h2>
          <p className={ui.muted}>Includes every company and record, not just the ones listed above.</p>
          <div className={ui.actions}>
            <a className={`${ui.button} ${ui.quiet}`} href="/api/sponsors/export?format=xlsx">Download for Excel (.xlsx)</a>
            <a className={`${ui.button} ${ui.quiet}`} href="/api/sponsors/export?format=csv">Download as CSV</a>
          </div>
        </section>
      )}
    </div>
  );
}
