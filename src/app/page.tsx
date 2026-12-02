import { Suspense } from "react";
import { AppShell } from "@/components/AppShell";
import { GrantFinder, GrantFinderFallback } from "@/components/GrantFinder";

export default function HomePage() {
  return (
    <AppShell>
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<GrantFinderFallback />}>
          <GrantFinder />
        </Suspense>
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>
            Community project — not affiliated with or endorsed by FIRST. Grant details change every season; confirm
            eligibility, amounts and deadlines on the sponsor&rsquo;s site before applying.
          </p>
        </div>
      </footer>
    </AppShell>
  );
}
