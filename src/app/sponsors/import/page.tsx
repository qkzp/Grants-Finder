import { ImportWizard } from "@/components/sponsors/import-wizard";
import ui from "@/components/sponsors/settings-ui.module.css";
import { requirePage } from "@/lib/session";

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default async function Import() {
  await requirePage("admin");
  return (
    <div className={ui.stack}>
      <h1>Import your spreadsheet</h1>
      <p>CSV or Excel (.xlsx), with a row of column titles above your list. You see what will happen before anything is saved.</p>
      <ImportWizard />
      <section className={ui.panel} aria-labelledby="export-heading">
        <h2 id="export-heading">Export</h2>
        <p>Download a copy of what is in the tracker. The file contains contact details, so share it with care.</p>
        {/* Plain links: these are file downloads, not pages. */}
        <div className={ui.actions}>
          <a className={`${ui.button} ${ui.quiet}`} href="/api/sponsors/export?format=xlsx">Download for Excel (.xlsx)</a>
          <a className={`${ui.button} ${ui.quiet}`} href="/api/sponsors/export?format=csv">Download as CSV</a>
        </div>
        <p>Starting a new list? Fill in the blank spreadsheet, then import it above.</p>
        <div className={ui.actions}>
          <a className={`${ui.button} ${ui.quiet}`} href="/api/sponsors/export?template=1&format=xlsx">
            Download blank spreadsheet
          </a>
        </div>
      </section>
    </div>
  );
}
