"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { authClient } from "@/components/auth-client";

export function Nav({ unfiled, admin }: { unfiled: number; admin: boolean }) {
  const path = usePathname();
  const items = [
    ["/sponsors", "Dashboard"], ["/sponsors/companies", "Companies"], ["/sponsors/money", "Money"], ["/sponsors/emails", "Emails"],
    ...(admin ? [["/sponsors/import", "Import & export"]] : []), ["/sponsors/settings", "Settings"],
  ];
  return (
    <nav className="nav" aria-label="Sponsorship tracker">
      {items.map(([href, label]) => (
        <Link key={href} href={href} aria-current={(href === "/sponsors" ? path === href : path.startsWith(href)) ? "page" : undefined}>
          {label}
          {href === "/sponsors/emails" && unfiled > 0 && <span className="badge" title="Emails waiting to be filed">{unfiled}</span>}
        </Link>
      ))}
    </nav>
  );
}

export function SignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="quiet"
      onClick={async () => {
        await authClient.signOut();
        router.push("/sign-in");
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}

/** Pulls in other people's changes: checks a counter while the tab is visible. */
export function LiveRefresh() {
  const router = useRouter();
  const seen = useRef<string | null>(null);
  useEffect(() => {
    let stopped = false;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const res = await fetch("/api/sponsors/version", { cache: "no-store" }).catch(() => null);
      if (stopped || !res) return;
      if (res.status === 401) return router.refresh(); // signed out or access removed
      if (!res.ok) return;
      const { version } = await res.json();
      if (seen.current !== null && seen.current !== version) router.refresh();
      seen.current = version;
    };
    check();
    const timer = setInterval(check, 5000);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [router]);
  return null;
}
