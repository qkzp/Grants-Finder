// Import and export shortcuts. Render only for admins.
import Link from "next/link";
import ui from "./settings-ui.module.css";

export function SettingsSpreadsheets() {
  return (
    <section className={ui.panel} id="spreadsheets">
      <h2>Import and export</h2>
      <p>Bring in a list you already have, or start from a blank spreadsheet.</p>
      <div className={ui.actions}>
        <Link className={ui.button} href="/sponsors/import">Import a spreadsheet</Link>
        {/* Plain links: these are file downloads, not pages. */}
        <a className={`${ui.button} ${ui.quiet}`} href="/api/sponsors/export?template=1&format=xlsx">Download blank spreadsheet</a>
      </div>
      <p>Download a copy of what is in the tracker. The file contains contact details, so share it with care.</p>
      <div className={ui.actions}>
        <a className={`${ui.button} ${ui.quiet}`} href="/api/sponsors/export?format=xlsx">Download for Excel (.xlsx)</a>
        <a className={`${ui.button} ${ui.quiet}`} href="/api/sponsors/export?format=csv">Download as CSV</a>
      </div>
    </section>
  );
}
