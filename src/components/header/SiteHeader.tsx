"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/components/auth-client";
import { Button } from "@/components/shadcn/button";

export interface SiteHeaderProps {
  shortlistCount: number;
  onOpenShortlist: () => void;
  onSubmitGrant: () => void;
}

/** "Sign in" when signed out, the account name and "Sign out" when signed in. */
function AccountControls() {
  const router = useRouter();
  const { data } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const user = data?.user;

  // Still loading counts as signed out, so the server HTML and the first client render match.
  if (!user) {
    return (
      <Link href="/sign-in" className="btn btn-secondary">
        Sign in
      </Link>
    );
  }

  async function signOut() {
    setSigningOut(true);
    await authClient.signOut();
    setSigningOut(false);
    router.refresh();
  }

  return (
    <>
      <span className="hd-account" title={user.email}>
        {user.name || user.email}
      </span>
      <Button variant="secondary" disabled={signingOut} onClick={signOut}>
        Sign out
      </Button>
    </>
  );
}

export function SiteHeader({ shortlistCount, onOpenShortlist, onSubmitGrant }: SiteHeaderProps) {
  return (
    <header className="hd-header">
      <div className="container hd-header-inner">
        <Link href="/" className="hd-wordmark">
          <svg className="hd-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path fillRule="evenodd" d="M12 1.5 21.1 6.75v10.5L12 22.5l-9.1-5.25V6.75L12 1.5Zm0 6a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" />
          </svg>
          <span className="hd-wordmark-text">
            <span className="hd-wordmark-first">FIRST</span> <span>Grant Finder</span>
          </span>
        </Link>
        <div className="hd-actions">
          <Button variant="bare" className="btn hd-add" aria-haspopup="dialog" onClick={onSubmitGrant}>
            Add a grant
          </Button>
          <Button variant="secondary" aria-haspopup="dialog" data-focus-fallback onClick={onOpenShortlist}>
            Shortlist <span className="num">({shortlistCount})</span>
          </Button>
          <AccountControls />
        </div>
      </div>
    </header>
  );
}
