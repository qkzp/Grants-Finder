import Link from "next/link";

/** Shown in place of the figures while there are no companies yet. */
export function GettingStarted({ admin }: { admin: boolean }) {
  return (
    <section className="panel" aria-labelledby="start-heading">
      <h2 id="start-heading">Start your list</h2>
      {admin ? (
        <>
          <p>No companies yet. If you keep a spreadsheet of sponsors or grants, import it. You see what will happen before anything is saved.</p>
          <div className="actions">
            <Link className="button" href="/sponsors/import">Import a spreadsheet</Link>
            <Link className="button quiet" href="/sponsors/companies/new">Add one company</Link>
          </div>
          <p>No spreadsheet yet? Fill in the blank one, then import it.</p>
          {/* A plain link: this is a file download, not a page. */}
          <div className="actions">
            <a className="button quiet" href="/api/sponsors/export?template=1&format=xlsx">Download blank spreadsheet</a>
          </div>
        </>
      ) : (
        <>
          <p>No companies yet. Add one here, or ask an admin to import your group’s spreadsheet.</p>
          <div className="actions">
            <Link className="button" href="/sponsors/companies/new">Add a company</Link>
          </div>
        </>
      )}
    </section>
  );
}

/** For admins only: the page decides, and the download route checks again. */
export function DownloadCopy() {
  return (
    <section aria-labelledby="download-heading">
      <h2 id="download-heading">Download a copy</h2>
      <p className="muted">Your tracker as a spreadsheet. It contains contact details, so share it with care.</p>
      {/* Plain links: these are file downloads, not pages. */}
      <div className="actions">
        <a className="button quiet" href="/api/sponsors/export?format=xlsx">Download for Excel (.xlsx)</a>
        <a className="button quiet" href="/api/sponsors/export?format=csv">Download as CSV</a>
      </div>
    </section>
  );
}
