"use client";

/** Client shell: header, shortlist-drawer state and the "Add a grant" dialog (stays mounted to keep drafts). */
import Link from "next/link";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { authClient } from "@/components/auth-client";
import { SiteHeader } from "@/components/header/SiteHeader";
import { SubmitGrantModal } from "@/components/submit/SubmitGrantModal";
import { useShortlist } from "@/lib/grants/shortlist";

const ShortlistUi = createContext({ open: false, setOpen: (() => {}) as (open: boolean) => void });
export const useShortlistUi = () => useContext(ShortlistUi);

/** One line above the grant list for signed-out visitors. Nothing is shown while the session loads. */
function SignInBand() {
  const { data, isPending } = authClient.useSession();
  if (isPending || data) return null;
  return (
    <div className="hd-band">
      <div className="container hd-band-inner">
        <Link href="/sign-in" className="hd-band-link">
          Sign in to join or create a team.
        </Link>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [submitOpen, setSubmitOpen] = useState(false);
  const [shortlistOpen, setShortlistOpen] = useState(false);
  const openSubmit = useCallback(() => setSubmitOpen(true), []);
  const closeSubmit = useCallback(() => setSubmitOpen(false), []);
  const openShortlist = useCallback(() => setShortlistOpen(true), []);
  const ui = useMemo(() => ({ open: shortlistOpen, setOpen: setShortlistOpen }), [shortlistOpen]);
  const { items } = useShortlist();

  return (
    <MotionConfig reducedMotion="user">
      <ShortlistUi.Provider value={ui}>
        <a href="#main" className="skip-link">
          Skip to grant search
        </a>
        <SiteHeader shortlistCount={items.length} onOpenShortlist={openShortlist} onSubmitGrant={openSubmit} />
        <SignInBand />
        {children}
        <SubmitGrantModal open={submitOpen} onClose={closeSubmit} />
      </ShortlistUi.Provider>
    </MotionConfig>
  );
}
