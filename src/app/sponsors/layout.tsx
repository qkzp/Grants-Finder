import Link from "next/link";
import { Suspense } from "react";
import { LiveRefresh, Nav, SignOut } from "@/components/sponsors/chrome";
import styles from "@/components/sponsors/tracker.module.css";
import { requirePage } from "@/lib/session";
import { sponsorDb } from "@/lib/sponsors/db";
import { getSettings } from "@/lib/sponsors/queries";

// Reads the session and the database, so it streams behind a boundary. The pages do the same.
async function Chrome() {
  const user = await requirePage();
  const db = sponsorDb();
  const settings = await getSettings(db);
  const [{ n }] = await db.query<{ n: number }>("select count(*)::float8 as n from emails where organization_id is null");
  return (
    <>
      <header className="top">
        <div className="top-row">
          <Link href="/sponsors" className="brand">{settings.group_name}</Link>
          <form className="top-search" action="/sponsors" role="search">
            <input name="q" aria-label="Check a company, person, email or website" placeholder="Check a company" required />
            <button>Check</button>
          </form>
          <SignOut />
        </div>
        <Nav unfiled={n} admin={user.role === "admin"} />
      </header>
    </>
  );
}

// Renders per request: reads the signed-in session or URL data, so it must not be prerendered.
export const instant = false;

export default function SponsorsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.tracker}>
      <Suspense fallback={<header className="top"><div className="top-row"><span className="brand">Sponsorship tracker</span></div></header>}>
        <Chrome />
      </Suspense>
      <main id="main">{children}</main>
      <LiveRefresh />
    </div>
  );
}
