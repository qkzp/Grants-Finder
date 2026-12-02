/**
 * Date-only helpers. All grant dates are calendar dates ("YYYY-MM-DD") with no time zone;
 * "today" is always the calendar date in America/New_York (FIRST HQ / most sponsor deadlines).
 * Client-safe.
 */
import type { IsoDate } from "./types";

export const GRANT_TIME_ZONE = "America/New_York";

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

const nyDateParts = new Intl.DateTimeFormat("en-US", {
  timeZone: GRANT_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's calendar date in America/New_York, e.g. "2026-11-29". */
export function todayInNewYork(now: Date = new Date()): IsoDate {
  const parts = nyDateParts.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** True for a real calendar date in "YYYY-MM-DD" form (rejects 2027-02-30). */
export function isValidIsoDate(value: unknown): value is IsoDate {
  if (typeof value !== "string") return false;
  const m = ISO_DATE_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

function isoToUtcMs(iso: IsoDate): number {
  const m = ISO_DATE_RE.exec(iso);
  if (!m) throw new RangeError(`Invalid date-only string: ${iso}`);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/** Whole calendar days from `from` to `to` (positive when `to` is later). DST-safe. */
export function diffCalendarDays(from: IsoDate, to: IsoDate): number {
  return Math.round((isoToUtcMs(to) - isoToUtcMs(from)) / MS_PER_DAY);
}

/** Calendar date `days` after `iso` (negative to go back). */
export function addCalendarDays(iso: IsoDate, days: number): IsoDate {
  return new Date(isoToUtcMs(iso) + days * MS_PER_DAY).toISOString().slice(0, 10);
}

/** Prisma returns @db.Date columns as UTC-midnight Date objects; convert to "YYYY-MM-DD". */
export function dateToIso(value: Date | null | undefined): IsoDate | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

/** "YYYY-MM-DD" → UTC-midnight Date for writing @db.Date columns. */
export function isoToDate(value: IsoDate | null | undefined): Date | null {
  return value ? new Date(isoToUtcMs(value)) : null;
}

const displayFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
});

/** "2027-01-15" → "Jan 15, 2027". Formatting in UTC keeps the calendar date from shifting. */
export function formatDisplayDate(iso: IsoDate | null | undefined): string | null {
  if (!iso || !isValidIsoDate(iso)) return null;
  return displayFormat.format(new Date(isoToUtcMs(iso)));
}
