"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { Button } from "@/components/shadcn/button";
import { FLAT_PAGE, GROUP_PAGE, groupGrants, resultSetKey } from "@/lib/grants/grouping";
import type { GrantDTO, SortOption } from "@/lib/grants/types";
import { GrantList } from "./GrantList";

export interface GrantResultsProps {
  grants: GrantDTO[];
  /** "initial": no data yet; "refreshing": keep previous rows, dimmed and aria-busy. */
  state: "initial" | "refreshing" | "ready" | "error";
  sort: SortOption;
  errorMessage?: string;
  hasActiveFilters: boolean;
  onOpenGrant: (grant: GrantDTO) => void;
  onRetry: () => void;
  onResetFilters: () => void;
  isTracked: (id: string) => boolean;
  onToggleTrack: (grant: GrantDTO) => void;
}

const SKELETON_ROWS = 5;

function Group({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="rs-group"
      inert={!present}
      aria-hidden={!present || undefined}
      exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.16 } }}
    >
      {children}
    </motion.div>
  );
}

function Skeleton() {
  return (
    <>
      <p className="sr-only" role="status">
        Loading grants
      </p>
      <div aria-hidden="true">
        <div className="rs-heading">
          <span className="rs-bone rs-bone-heading" />
        </div>
        <div className="rs-rows">
          {Array.from({ length: SKELETON_ROWS }, (_, i) => (
            <div className="rs-item" key={i}>
              <div className="rs-row">
                <div className="rs-when">
                  <span className="rs-bone rs-bone-when" />
                </div>
                <div className="rs-main">
                  <span className="rs-bone rs-bone-title" />
                  <span className="rs-bone rs-bone-org" />
                </div>
                <div className="rs-amount">
                  <span className="rs-bone rs-bone-amount" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function GrantResults({
  grants,
  state,
  sort,
  errorMessage,
  hasActiveFilters,
  onOpenGrant,
  onRetry,
  onResetFilters,
  isTracked,
  onToggleTrack,
}: GrantResultsProps) {
  // While refreshing, the rows on screen belong to the previous query, so keep their layout too.
  const [settledSort, setSettledSort] = useState(sort);
  if (state !== "refreshing" && settledSort !== sort) setSettledSort(sort);
  const layoutSort = state === "refreshing" ? settledSort : sort;

  // "Show more" counts, per list; cleared as soon as the result set changes.
  const setKey = useMemo(() => resultSetKey(grants, layoutSort), [grants, layoutSort]);
  const [shown, setShown] = useState<{ key: string; limits: Record<string, number> }>({ key: setKey, limits: {} });
  if (shown.key !== setKey) setShown({ key: setKey, limits: {} });
  const limits = shown.key === setKey ? shown.limits : {};
  const showMore = (id: string, page: number) =>
    setShown((s) => ({ ...s, limits: { ...s.limits, [id]: (s.limits[id] ?? page) + page } }));

  const groups = useMemo(() => (layoutSort === "due" ? groupGrants(grants) : null), [grants, layoutSort]);

  // "Try again" and "Clear all" disappear once used; park focus on the results so it is not lost.
  const root = useRef<HTMLElement>(null);
  const leaveMessage = (action: () => void) => {
    root.current?.focus({ preventScroll: true });
    action();
  };

  const rowProps = { isTracked, onOpen: onOpenGrant, onToggleTrack };

  let body: ReactNode;
  if (state === "initial") {
    body = <Skeleton />;
  } else if (state === "error") {
    body = (
      <div className="rs-message" role="alert">
        <h2 className="rs-message-title">Couldn&apos;t load grants</h2>
        <p>{errorMessage || "Check your connection and try again."}</p>
        <Button onClick={() => leaveMessage(onRetry)}>Try again</Button>
      </div>
    );
  } else {
    body = (
      <div className="rs-list" aria-busy={state === "refreshing" ? "true" : undefined}>
        {grants.length === 0 ? (
          <div className="rs-message">
            <h2 className="rs-message-title">No grants match</h2>
            <p>Change your team details or search, or turn on &quot;show closed&quot;.</p>
            {hasActiveFilters ? (
              <Button variant="secondary" onClick={() => leaveMessage(onResetFilters)}>
                Clear all
              </Button>
            ) : null}
          </div>
        ) : groups ? (
          <AnimatePresence>
            {groups.map((group) => (
              <Group key={group.id}>
                <h2 className="rs-heading">
                  {group.label}
                  <span className="rs-heading-count num">
                    {group.grants.length}
                    <span className="sr-only"> {group.grants.length === 1 ? "grant" : "grants"}</span>
                  </span>
                </h2>
                <GrantList
                  grants={group.grants}
                  limit={limits[group.id] ?? GROUP_PAGE}
                  page={GROUP_PAGE}
                  moreContext={`grants in ${group.label}`}
                  onShowMore={() => showMore(group.id, GROUP_PAGE)}
                  {...rowProps}
                />
              </Group>
            ))}
          </AnimatePresence>
        ) : (
          <div className="rs-group-flat">
            <h2 className="sr-only">Grants</h2>
            <GrantList
              grants={grants}
              limit={limits.all ?? FLAT_PAGE}
              page={FLAT_PAGE}
              moreContext="grants"
              onShowMore={() => showMore("all", FLAT_PAGE)}
              {...rowProps}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <section ref={root} tabIndex={-1} className="rs-root" aria-label="Grant results">
      {body}
    </section>
  );
}
