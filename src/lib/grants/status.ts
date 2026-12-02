/** Grant status computation (single source of truth for server and client). Client-safe. */
import { diffCalendarDays } from "./dates";
import type { Frequency, GrantStatus, IsoDate } from "./types";

/** "Closing Soon" window: open and due in 0–14 calendar days, inclusive. */
export const CLOSING_SOON_DAYS = 14;

export interface StatusInput {
  openDate: IsoDate | null;
  dueDate: IsoDate | null;
  frequency: Frequency;
}

export interface StatusResult {
  status: GrantStatus;
  /** Calendar days from today to dueDate; negative once past; null without a dueDate. */
  daysUntilDue: number | null;
}

/**
 * Rules, evaluated in order against `today` (America/New_York calendar date):
 * 1. dueDate passed                      → CLOSED
 * 2. openDate in the future              → OPENS_SOON
 * 3. dueDate in 0–14 days                → CLOSING_SOON
 * 4. dueDate in > 14 days                → OPEN_NOW
 * 5. no dueDate, ROLLING                 → OPEN_NOW (verified rolling applications)
 * 6. no dueDate, already opened          → OPEN_NOW (open with no posted deadline)
 * 7. no dates for the next cycle         → DATES_UNANNOUNCED
 */
export function computeGrantStatus(grant: StatusInput, today: IsoDate): StatusResult {
  const daysUntilDue = grant.dueDate ? diffCalendarDays(today, grant.dueDate) : null;

  if (daysUntilDue !== null && daysUntilDue < 0) return { status: "CLOSED", daysUntilDue };
  if (grant.openDate && grant.openDate > today) return { status: "OPENS_SOON", daysUntilDue };
  if (daysUntilDue !== null) {
    return { status: daysUntilDue <= CLOSING_SOON_DAYS ? "CLOSING_SOON" : "OPEN_NOW", daysUntilDue };
  }
  if (grant.frequency === "ROLLING") return { status: "OPEN_NOW", daysUntilDue };
  if (grant.openDate) return { status: "OPEN_NOW", daysUntilDue };
  return { status: "DATES_UNANNOUNCED", daysUntilDue };
}

/** Short human phrase for the due date, e.g. "Due today", "Due in 3 days", "Closed 5 days ago". */
export function describeDueIn(daysUntilDue: number | null): string | null {
  if (daysUntilDue === null) return null;
  if (daysUntilDue === 0) return "Due today";
  if (daysUntilDue === 1) return "Due tomorrow";
  if (daysUntilDue > 1) return `Due in ${daysUntilDue} days`;
  if (daysUntilDue === -1) return "Closed yesterday";
  return `Closed ${Math.abs(daysUntilDue)} days ago`;
}
