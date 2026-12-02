"use client";

import { useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Dialog, DialogContentPrimitive, DialogOverlay, DialogPortal, DialogTitle } from "@/components/shadcn/dialog";

export interface OverlayProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** "center": dialog. "side": right-hand panel. Both are full-width sheets on phones. */
  place?: "center" | "side";
  eyebrow?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

const EASE = [0.2, 0, 0, 1] as const;
const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled])";

/** shadcn/Radix dialog (focus trap, Esc, scroll lock) with Motion enter/exit and focus restore. */
export function Overlay({ open, onClose, title, place = "center", eyebrow, children, footer }: OverlayProps) {
  const body = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const from = place === "side" ? { x: 40, y: 0 } : { x: 0, y: 16 };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <AnimatePresence>
        {open ? (
          <DialogPortal forceMount key="overlay">
            <DialogOverlay forceMount asChild className="">
              <motion.div
                className="ov-backdrop"
                data-place={place}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: EASE }}
              >
                <DialogContentPrimitive
                  forceMount
                  asChild
                  aria-describedby={undefined}
                  onOpenAutoFocus={(event) => {
                    opener.current = document.activeElement as HTMLElement | null;
                    const first = body.current?.querySelector<HTMLElement>(FOCUSABLE);
                    if (first) {
                      event.preventDefault();
                      first.focus({ preventScroll: true });
                    }
                  }}
                  onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    // The opener can be gone (e.g. a row inside the shortlist drawer that has since closed).
                    const target = opener.current?.isConnected
                      ? opener.current
                      : document.querySelector<HTMLElement>("[data-focus-fallback]");
                    target?.focus();
                  }}
                >
                  <motion.div
                    className="ov-panel"
                    initial={from}
                    animate={{ x: 0, y: 0 }}
                    exit={from}
                    transition={{ duration: 0.22, ease: EASE }}
                  >
                    <header className="ov-head">
                      <div className="ov-heading">
                        {eyebrow}
                        <DialogTitle className="ov-title">{title}</DialogTitle>
                      </div>
                      <button type="button" className="ov-close" aria-label="Close" onClick={onClose}>
                        <span aria-hidden="true">×</span>
                      </button>
                    </header>
                    <div ref={body} className="ov-body">
                      {children}
                    </div>
                    {footer ? <footer className="ov-foot">{footer}</footer> : null}
                  </motion.div>
                </DialogContentPrimitive>
              </motion.div>
            </DialogOverlay>
          </DialogPortal>
        ) : null}
      </AnimatePresence>
    </Dialog>
  );
}
