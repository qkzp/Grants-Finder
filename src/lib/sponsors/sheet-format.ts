// The app's own spreadsheet layout. Pure: usable in the browser and on the server.
import { FIELDS, type FieldKey } from "./import-parse";

const ORDER: readonly string[] = [
  "name", "website",
  "contactName", "contactEmail", "contactPhone", "contactTitle",
  "status", "contactedBy", "contactedOn", "followUpOn",
  "awardKind", "awardTitle", "awardStage", "pledged", "received", "season", "applyBy", "reportDue",
  "notes",
];

const rank = (key: string) => (ORDER.includes(key) ? ORDER.indexOf(key) : ORDER.length);

/** Canonical column order. Every importable field has a column; headers are the import labels. */
export const SHEET_COLUMNS: readonly { key: FieldKey; label: string }[] = [...FIELDS]
  .sort((a, b) => rank(a.key) - rank(b.key))
  .map((f) => ({ key: f.key, label: f.label }));

// Text a spreadsheet program could run as a formula. Leading apostrophes are included so that
// unescapeCell is an exact inverse, even for text that already looked escaped.
const NEEDS_ESCAPE = /^'*[=+\-@\t\r\n]/;
const ESCAPED = /^'(?='*[=+\-@\t\r\n])/;

/** Prefixes an apostrophe to anything that could be read as a formula. */
export const escapeCell = (value: string): string => (NEEDS_ESCAPE.test(value) ? `'${value}` : value);

/** Undoes escapeCell. Apply to each cell read from a file, before trimming it. */
export const unescapeCell = (value: string): string => value.replace(ESCAPED, "");

/** One cell from a CSV or Excel file as text. */
export function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString().slice(0, 10);
  // Excel shows 15 digits: a formula giving 0.30000000000000004 means 0.3.
  if (typeof value === "number" && !Number.isInteger(value)) return String(Number(value.toPrecision(15)));
  return unescapeCell(String(value));
}

/** CSV bytes as text. Excel saves UTF-16 or the old Windows encoding unless asked for UTF-8. */
export function decodeText(bytes: ArrayBuffer): string {
  const [a, b] = new Uint8Array(bytes);
  if (a === 0xff && b === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (a === 0xfe && b === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}
