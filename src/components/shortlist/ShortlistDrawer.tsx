"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Overlay } from "@/components/shared/Overlay";
import { diffCalendarDays, formatDisplayDate, todayInNewYork } from "@/lib/grants/dates";
import type { ShortlistItem } from "@/lib/grants/shortlist";
import { groupIdOf } from "@/lib/grants/grouping";

export interface ShortlistDrawerProps {
  open: boolean;
  onClose: () => void;
  items: ShortlistItem[];
  /** Loading or failure message for the last "open details" request. */
  notice?: string;
  /** Opens that grant's details; the drawer closes once they are available. */
  onOpen: (id: string) => void;
  onRemove: (id: string) => void;
}

export function ShortlistDrawer({ open, onClose, ...list }: ShortlistDrawerProps) {
  return (
    <Overlay open={open} onClose={onClose} title="Shortlist" place="side">
      <ShortlistBody {...list} onClose={onClose} />
    </Overlay>
  );
}

/** Days are recomputed from the due date because the stored countdown is only a snapshot. */
function describe(item: ShortlistItem, today: string) {
  const days = item.dueDate ? diffCalendarDays(today, item.dueDate) : null;
  const closed = item.status === "CLOSED" || (days !== null && days < 0);
  const group = groupIdOf({ status: closed ? "CLOSED" : item.status, daysUntilDue: days });
  const urgency = group === "week" ? "urgent" : group === "month" ? "soon" : "calm";

  let left: string;
  if (closed) left = "Closed";
  else if (days === null) left = "No deadline posted";
  else if (days === 0) left = "Due today";
  else left = days === 1 ? "1 day left" : `${days} days left`;

  // Upcoming deadlines first, then past ones, undated always last.
  const rank = days === null ? 2 : closed ? 1 : 0;
  return { item, left, urgency, rank, due: formatDisplayDate(item.dueDate) };
}

/** Mounted only while the drawer is open, so the announcement starts empty each time. */
function ShortlistBody({ items, notice, onClose, onOpen, onRemove }: Omit<ShortlistDrawerProps, "open">) {
  const reduceMotion = useReducedMotion();
  const [announcement, setAnnouncement] = useState("");
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());
  const focusBrowse = useRef(false);

  const today = todayInNewYork();
  const rows = items
    .map((item) => describe(item, today))
    .sort((a, b) => a.rank - b.rank || (a.item.dueDate ?? "").localeCompare(b.item.dueDate ?? ""));

  /** Focus moves to the next row's Remove button (else the previous one, else the empty state). */
  function remove(index: number) {
    const { item } = rows[index];
    const neighbour = rows[index + 1] ?? rows[index - 1];
    if (neighbour) removeButtons.current.get(neighbour.item.id)?.focus();
    else focusBrowse.current = true;
    setAnnouncement(`Removed ${item.title} from your shortlist.`);
    onRemove(item.id);
  }

  return (
    <>
      <p className="sr-only" role="status">
        {announcement}
      </p>

      <p className={notice ? "sl-note" : "sr-only"} role="status">
        {notice}
      </p>

      {rows.length > 0 ? <p className="sl-note">Closest deadline first. Saved on this device only.</p> : null}

      <ul className="sl-list">
        <AnimatePresence initial={false}>
          {rows.map(({ item, left, urgency, due }, index) => (
            <motion.li
              key={item.id}
              className="sl-item"
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.2, 0, 0, 1] }}
            >
              <div className="sl-row">
                <div className="sl-main">
                  <p className="sl-when num">
                    <strong className="sl-left" data-urgency={urgency}>
                      {left}
                    </strong>
                    {due ? <span>{due}</span> : null}
                  </p>
                  <button type="button" className="sl-open" onClick={() => onOpen(item.id)}>
                    <span className="sr-only">Open details: </span>
                    {item.title}
                  </button>
                  <p className="sl-meta">
                    {item.organization} · {item.amountDisplay}
                  </p>
                </div>
                <button
                  type="button"
                  className="link-btn sl-remove"
                  aria-label={`Remove ${item.title} from shortlist`}
                  ref={(node) => {
                    if (node) removeButtons.current.set(item.id, node);
                    return () => void removeButtons.current.delete(item.id);
                  }}
                  onClick={() => remove(index)}
                >
                  Remove
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {rows.length === 0 ? (
        <div className="sl-empty">
          <h3>No saved grants yet</h3>
          <p>Save a grant from the list to keep its deadline here, closest first.</p>
          <button
            type="button"
            className="btn btn-primary"
            ref={(node) => {
              if (node && focusBrowse.current) {
                focusBrowse.current = false;
                node.focus();
              }
            }}
            onClick={onClose}
          >
            Browse grants
          </button>
        </div>
      ) : null}
    </>
  );
}
