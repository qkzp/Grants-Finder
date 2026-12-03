import Link from "next/link";
import { Suspense } from "react";
import { ClaimTag, StatusChip } from "@/components/sponsors/bits";
import { requirePage } from "@/lib/session";
import { sponsorDb } from "@/lib/sponsors/db";
import { formatDate, STATUS_LABEL, STATUSES } from "@/lib/sponsors/labels";
import { listOrganizations, PAGE_SIZE } from "@/lib/sponsors/queries";

type Params = { q?: string; status?: string; owner?: string; page?: string };

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default function Companies({ searchParams }: { searchParams: Promise<Params> }) {
  return (
    <Suspense fallback={<p className="muted">Loading…</p>}>
      <CompanyList searchParams={searchParams} />
    </Suspense>
  );
}

async function CompanyList({ searchParams }: { searchParams: Promise<Params> }) {
  const user = await requirePage();
  const params = await searchParams;
  const search = (params.q ?? "").slice(0, 200);
  const status = (STATUSES as readonly string[]).includes(params.status ?? "") ? params.status! : "";
  const owner = ["mine", "unclaimed"].includes(params.owner ?? "") ? params.owner! : "";
  const page = Math.max(1, Math.min(10_000, Math.floor(Number(params.page)) || 1));
  const { rows, total } = await listOrganizations(sponsorDb(), { search, status, owner, userId: user.id, page });
  const link = (p: number) => `/sponsors/companies?${new URLSearchParams({ q: search, status, owner, page: String(p) })}`;

  return (
    <>
      <div className="title-row">
        <h1>Companies</h1>
        <div className="actions">
          <Link className="button" href="/sponsors/companies/new">Add company</Link>
          {user.role === "admin" && (
            <>
              {/* Plain links: these are file downloads, so Next must not prefetch or route them. */}
              <a className="button quiet" href="/api/sponsors/export?format=xlsx" download>Download all (Excel)</a>
              <a className="button quiet" href="/api/sponsors/export?format=csv" download>Download all (CSV)</a>
            </>
          )}
        </div>
      </div>
      <form action="/sponsors/companies" className="fields" key={`${search}|${status}|${owner}`}>
        <label>Search<input name="q" defaultValue={search} placeholder="Name, contact, email or website" /></label>
        <label>Status
          <select name="status" defaultValue={status}>
            <option value="">Any status</option>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </label>
        <label>Claimed
          <select name="owner" defaultValue={owner}>
            <option value="">Anyone</option>
            <option value="mine">By me</option>
            <option value="unclaimed">Not claimed</option>
          </select>
        </label>
        <button className="quiet">Apply</button>
      </form>

      {rows.length === 0 ? (
        <p className="muted">
          {search || status || owner ? "No companies match these filters." : "No companies yet. Add one, or ask an admin to import your spreadsheet."}
        </p>
      ) : (
        <ul className="list">
          {rows.map((o) => (
            <li key={o.id}>
              <div className="row">
                <Link href={`/sponsors/companies/${o.id}`}><strong>{o.name}</strong></Link>
                <StatusChip status={o.status} />
                <span className="muted small">{o.domain}</span>
                <span className="push small">
                  {o.lastOn ? `Last contact ${formatDate(o.lastOn)}` : ""}
                  {o.follow_up_on ? ` · Follow up ${formatDate(o.follow_up_on)}` : ""}
                </span>
              </div>
              <ClaimTag by={o.claimedBy} />
            </li>
          ))}
        </ul>
      )}
      {total > 0 && (
        <div className="row">
          <span className="muted">{total} {total === 1 ? "company" : "companies"}</span>
          {page > 1 && <Link href={link(page - 1)}>Previous</Link>}
          {page * PAGE_SIZE < total && <Link href={link(page + 1)}>Next</Link>}
        </div>
      )}
    </>
  );
}
