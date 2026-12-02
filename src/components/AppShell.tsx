"use client";

/** Client shell: header, shortlist-drawer state and the "Add a grant" dialog (stays mounted to keep drafts). */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { SiteHeader } from "@/components/header/SiteHeader";
import { SubmitGrantModal } from "@/components/submit/SubmitGrantModal";
import { useShortlist } from "@/lib/grants/shortlist";

const ShortlistUi = createContext({ open: false, setOpen: (() => {}) as (open: boolean) => void });
export const useShortlistUi = () => useContext(ShortlistUi);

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
        {children}
        <SubmitGrantModal open={submitOpen} onClose={closeSubmit} />
      </ShortlistUi.Provider>
    </MotionConfig>
  );
}
