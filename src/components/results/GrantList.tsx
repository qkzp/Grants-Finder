import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { Button } from "@/components/shadcn/button";
import type { GrantDTO } from "@/lib/grants/types";
import { GrantRow, type GrantRowProps } from "./GrantRow";

const EASE = [0.2, 0, 0, 1] as const;

/** Rows fade in with a short stagger and collapse when a filter removes them. */
function ListItem({ delayStep, children }: { delayStep: number; children: ReactNode }) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return (
    <motion.li
      className={present ? "rs-item" : "rs-item rs-item-leaving"}
      inert={!present}
      aria-hidden={!present || undefined}
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: reduced ? 0 : 0.2, ease: EASE, delay: reduced ? 0 : Math.min(delayStep, 8) * 0.025 },
      }}
      exit={{ opacity: 0, height: 0, transition: { duration: reduced ? 0 : 0.18, ease: EASE } }}
    >
      {children}
    </motion.li>
  );
}

export interface GrantListProps extends Pick<GrantRowProps, "onOpen" | "onToggleTrack"> {
  grants: GrantDTO[];
  /** How many rows to render. */
  limit: number;
  /** Rows added by each "Show more". */
  page: number;
  /** Finishes the button's accessible name, e.g. "grants in This week". */
  moreContext: string;
  onShowMore: () => void;
  isTracked: (id: string) => boolean;
}

/** A capped list of rows with its own "Show more"; only rendered rows cost anything. */
export function GrantList({
  grants,
  limit,
  page,
  moreContext,
  onShowMore,
  isTracked,
  onOpen,
  onToggleTrack,
}: GrantListProps) {
  const visible = grants.slice(0, limit);
  const remaining = grants.length - visible.length;
  const list = useRef<HTMLOListElement>(null);
  const focusIndex = useRef<number | null>(null);

  // After "Show more", move focus to the first new row so keyboard users carry on from there
  // (and focus is not lost when the button disappears).
  useEffect(() => {
    if (focusIndex.current === null) return;
    const titles = list.current?.querySelectorAll<HTMLButtonElement>("li:not([inert]) .rs-title-btn");
    titles?.[focusIndex.current]?.focus({ preventScroll: true });
    focusIndex.current = null;
  }, [limit]);

  return (
    <>
      <ol ref={list} className="rs-rows" role="list">
        <AnimatePresence>
          {visible.map((grant, i) => (
            <ListItem key={grant.id} delayStep={i % page}>
              <GrantRow grant={grant} tracked={isTracked(grant.id)} onOpen={onOpen} onToggleTrack={onToggleTrack} />
            </ListItem>
          ))}
        </AnimatePresence>
      </ol>
      {remaining > 0 ? (
        <Button
          variant="secondary"
          className="rs-more"
          onClick={() => {
            focusIndex.current = visible.length;
            onShowMore();
          }}
        >
          Show more <span className="sr-only">{moreContext} </span>
          <span className="rs-more-count num">({remaining} left)</span>
        </Button>
      ) : null}
    </>
  );
}
