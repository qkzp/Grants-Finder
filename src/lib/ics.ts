/**
 * Client-side .ics (RFC 5545) export of a grant deadline as an all-day event with two reminders.
 * Pure functions except `downloadGrantIcs`, which needs a browser.
 */
import { addCalendarDays } from "./grants/dates";
import type { GrantDTO } from "./grants/types";

export type IcsGrant = Pick<
  GrantDTO,
  "id" | "title" | "organization" | "dueDate" | "amountDisplay" | "applicationUrl"
>;

const CRLF = "\r\n";
const MAX_OCTETS = 75;

/** Escape a TEXT value per RFC 5545 section 3.3.11. */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

const encoder = new TextEncoder();

function octets(char: string): number {
  return encoder.encode(char).length;
}

/**
 * Fold a content line so no physical line exceeds 75 octets (UTF-8). Continuation lines start
 * with one space, which counts toward their 75. Never splits a code point.
 */
export function foldIcsLine(line: string): string {
  if (encoder.encode(line).length <= MAX_OCTETS) return line;
  const lines: string[] = [];
  let current = "";
  let currentOctets = 0;
  for (const char of line) {
    const size = octets(char);
    if (currentOctets + size > MAX_OCTETS) {
      lines.push(current);
      current = " ";
      currentOctets = 1;
    }
    current += char;
    currentOctets += size;
  }
  lines.push(current);
  return lines.join(CRLF);
}

/** "2026-12-31" -> "20261231". */
function toIcsDate(iso: string): string {
  return iso.replace(/-/g, "");
}

function toIcsUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function buildGrantIcs(grant: IcsGrant, options: { now?: Date } = {}): string {
  if (!grant.dueDate) {
    throw new Error("Cannot build a calendar event for a grant without a due date.");
  }
  const now = options.now ?? new Date();
  const start = toIcsDate(grant.dueDate);
  const end = toIcsDate(addCalendarDays(grant.dueDate, 1));

  const description = [
    `Organization: ${grant.organization}`,
    `Award: ${grant.amountDisplay}`,
    `Apply: ${grant.applicationUrl}`,
  ].join("\n");

  const alarm = (trigger: string, days: number): string[] => [
    "BEGIN:VALARM",
    `TRIGGER:${trigger}`,
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(`${grant.title} is due in ${days} days`)}`,
    "END:VALARM",
  ];

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FIRST Grant Finder//Deadline Export//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${grant.id}-deadline@first-grant-finder`,
    `DTSTAMP:${toIcsUtcStamp(now)}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${escapeIcsText(`Grant deadline: ${grant.title}`)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    // Defense in depth: never let a stored URL inject extra calendar lines.
    `URL:${grant.applicationUrl.replace(/[\r\n\t]/g, "")}`,
    "TRANSP:TRANSPARENT",
    ...alarm("-P14D", 14),
    ...alarm("-P3D", 3),
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.map(foldIcsLine).join(CRLF) + CRLF;
}

/** "Gene Haas Foundation" -> "gene-haas-foundation-grant-deadline.ics". */
export function icsFileName(grant: { title: string }): string {
  const slug = grant.title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return `${slug || "grant"}-grant-deadline.ics`;
}

export function downloadGrantIcs(grant: IcsGrant): void {
  const ics = buildGrantIcs(grant);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = icsFileName(grant);
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
