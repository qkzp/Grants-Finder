import Link from "next/link";
import { Suspense } from "react";
import { ClaimTag, StatusChip } from "@/components/sponsors/bits";
import { GrantDeadlines } from "@/components/sponsors/dashboard-deadlines";
import { grantDeadlines } from "@/components/sponsors/dashboard-queries";
import { DownloadCopy, GettingStarted } from "@/components/sponsors/dashboard-start";
import { DuplicateList } from "@/components/sponsors/duplicate-list";
import { requirePage } from "@/lib/session";
import { sponsorDb } from "@/lib/sponsors/db";
import { findDuplicates, parseSearch } from "@/lib/sponsors/duplicates";
import { formatDate, STATUS_LABEL, STATUSES } from "@/lib/sponsors/labels";
import { formatMoney } from "@/lib/sponsors/money";
import { dashboard, getSettings, seasons } from "@/lib/sponsors/queries";

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default function Dashboard({ searchParams }: { searchParams: Promise<{ q?: string; season?: string }> }) {
  return (
    <Suspense fallback={<p className="muted">Loading…</p>}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }: { searchParams: Promise<{ q?: string; season?: string }> }) {
  const user = await requirePage();
  const admin = user.role === "admin";
  const { q = "", season = "" } = await searchParams;
  const query = q.slice(0, 200).trim();
  const db = sponsorDb();
  const settings = await getSettings(db);
  const found = query ? await findDuplicates(db, parseSearch(query)) : null;
  const data = await dashboard(db, season);
  const allSeasons = await seasons(db);
  const deadlines = await grantDeadlines(db, settings.today);
  // Money, deadlines and follow-ups all belong to a company, so with none there is nothing to show.
  const empty = Object.values(data.statusCounts).every((n) => n === 0);
  const money = (cents: number) => formatMoney(cents, settings.currency);
  const percent = data.money.pledged ? Math.min(100, Math.round((data.money.received / data.money.pledged) * 100)) : 0;

  return (
    <>
      <div className="check-hero">
        <h1>Check before you contact</h1>
        <form action="/sponsors" role="search">
          {/* key: refill the box when the query changes from the header search */}
          <input key={query} name="q" defaultValue={query} required aria-label="Company name, contact name, email or website"
            placeholder="Company, person, email or website" />
          <button>Check</button>
        </form>
        {found && found.length > 0 && <DuplicateList items={found} />}
        {found && found.length === 0 && (
          <div className="panel">
            <p><strong>Nothing matches “{query}”.</strong> Add it now so nobody else takes it.</p>
            <Link className="button" href={`/sponsors/companies/new?name=${encodeURIComponent(query)}`}>Add this company</Link>
          </div>
        )}
      </div>

      {empty ? <GettingStarted admin={admin} /> : (
        <>
          <GrantDeadlines deadlines={deadlines} />

          <section>
            <div className="title-row">
              <h2>Money</h2>
              {allSeasons.length > 0 && (
                <nav className="row small" aria-label="Season">
                  {["", ...allSeasons].map((s) => (
                    <Link key={s} href={s ? `/sponsors?season=${encodeURIComponent(s)}` : "/sponsors"} aria-current={s === season ? "true" : undefined}
                      style={s === season ? { fontWeight: 700 } : undefined}>
                      {s || "All seasons"}
                    </Link>
                  ))}
                </nav>
              )}
            </div>
            <div className="panel">
              <div className="figures">
                <div className="figure"><span>Total raised (received)</span><strong>{money(data.money.received)}</strong></div>
                <div className="figure"><span>Pledged</span><strong>{money(data.money.pledged)}</strong></div>
                <div className="figure"><span>Pledged, not yet received</span><strong>{money(data.money.outstanding)}</strong></div>
                <div className="figure"><span>Asked, waiting</span><strong>{money(data.money.asked)}</strong></div>
              </div>
              {data.money.pledged > 0 && (
                <>
                  <div className="meter" role="img" aria-label={`${percent}% of pledged money received`}><span style={{ width: `${percent}%` }} /></div>
                  <p className="small muted">{percent}% of pledged money has arrived.</p>
                </>
              )}
            </div>
          </section>

          <section>
            <h2>Outreach</h2>
            <div className="counts">
              {STATUSES.map((s) => (
                <Link key={s} href={`/sponsors/companies?status=${s}`}>
                  <strong className="num">{data.statusCounts[s]}</strong>
                  {STATUS_LABEL[s]}
                </Link>
              ))}
            </div>
          </section>

          <div className="columns">
            <section>
              <h2>Follow-ups due</h2>
              {data.followUps.length === 0 ? (
                <p className="muted">Nothing due in the next 7 days. Set a follow-up date when you log a contact.</p>
              ) : (
                <ul className="list">
                  {data.followUps.map((f) => (
                    <li key={f.id}>
                      <div className="row">
                        <Link href={`/sponsors/companies/${f.id}`}><strong>{f.name}</strong></Link>
                        <StatusChip status={f.status} />
                        <span className="push" style={f.follow_up_on < settings.today ? { color: "var(--c-red)", fontWeight: 700 } : undefined}>
                          {f.follow_up_on < settings.today ? "Overdue: " : ""}{formatDate(f.follow_up_on)}
                        </span>
                      </div>
                      <ClaimTag by={f.claimedBy} />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h2>Sponsors by tier</h2>
              {data.sponsors.every((g) => g.sponsors.length === 0) ? (
                <p className="muted">No committed sponsors yet. Tiers are set up under Settings.</p>
              ) : (
                <ul className="list">
                  {data.sponsors.map((group) => (
                    <li key={group.name}>
                      <div className="row"><h3>{group.name}</h3><span className="push num">{group.sponsors.length}</span></div>
                      {group.sponsors.map((s) => (
                        <div key={s.id} className="row">
                          <Link href={`/sponsors/companies/${s.id}`}>{s.name}</Link>
                          <span className="push num">{money(s.amount)}</span>
                        </div>
                      ))}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {admin && <DownloadCopy />}
        </>
      )}
    </>
  );
}
