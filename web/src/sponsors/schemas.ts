/**
 * zod shapes for everything the sponsor tracker reads and writes. firestore.rules enforces the same
 * limits on the server side; keep the two in step.
 */
import { z } from "zod";

export const STATUSES = ["planned", "contacted", "packet_sent", "replied", "declined", "sponsored"] as const;
export const STATUS_LABEL = {
  planned: "Not emailed yet",
  contacted: "Emailed",
  packet_sent: "Packet sent",
  replied: "Replied",
  declined: "Declined",
  sponsored: "Accepted",
} as const;
/** Days after the packet goes out before a silent company counts as "no response". */
export const NO_REPLY_DAYS = 4;
export const CHANNELS = ["email", "phone", "in_person", "web_form", "other"] as const;
export const CHANNEL_LABEL = {
  email: "Email",
  phone: "Phone",
  in_person: "In person",
  web_form: "Web form",
  other: "Other",
} as const;
export const STAGES = ["proposed", "committed", "declined"] as const;
export const STAGE_LABEL = { proposed: "Asked, waiting", committed: "Committed", declined: "Declined" } as const;
export const KINDS = ["sponsorship", "grant"] as const;
export const KIND_LABEL = { sponsorship: "Sponsorship", grant: "Grant" } as const;

const MAX_CENTS = 100_000_000_000;

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const required = (label: string, max: number) => text(max).min(1, `${label} is required.`);
const day = z.union([z.literal(""), z.iso.date("Use a real date.")]);

export const companyInput = z.object({
  name: required("Company name", 200),
  website: text(500),
  contactName: text(200),
  contactEmail: z.union([z.literal(""), z.email("Enter a valid email address.").max(200)]),
  contactPhone: text(60),
  notes: text(4000),
  status: z.enum(STATUSES),
  followUpOn: day,
  packetSentOn: day.default(""),
  tier: text(60).default(""),
  amountCents: z.number().int().min(0).max(MAX_CENTS, "That amount looks too large.").default(0),
});
export type CompanyInput = z.infer<typeof companyInput>;
export type Company = CompanyInput & { id: string; claimedBy: string; claimedByName: string };

export const outreachInput = z.object({
  occurredOn: z.iso.date("Pick the date."),
  channel: z.enum(CHANNELS),
  status: z.enum(STATUSES),
  note: text(20000),
});
export type OutreachInput = z.infer<typeof outreachInput>;
export type Outreach = OutreachInput & { id: string; recordedByName: string };

export const awardInput = z.object({
  companyId: required("Company", 128),
  companyName: required("Company", 200),
  kind: z.enum(KINDS),
  title: text(200),
  season: text(40),
  stage: z.enum(STAGES),
  pledgedCents: z.number().int().min(0).max(MAX_CENTS, "That amount looks too large."),
  inKind: text(500),
  applyBy: day,
  reportDue: day,
  notes: text(4000),
});
export type AwardInput = z.infer<typeof awardInput>;

export const paymentInput = z.object({
  amountCents: z.number().int().min(1, "Enter an amount above zero.").max(MAX_CENTS),
  receivedOn: z.iso.date("Pick the date."),
  method: text(60),
});
export type Payment = z.infer<typeof paymentInput>;
export type Award = AwardInput & { id: string; payments: Payment[] };

/** "1,250.50" or "$300" → cents; null when it is not a dollar amount. */
export function parseDollars(value: string): number | null {
  const cleaned = value.replace(/[$,\s]/g, "");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

export function dollars(cents: number): string {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

/** Same key for "Acme, Inc." and "acme inc" so duplicates are caught before saving. */
export function nameKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(inc|llc|ltd|co|corp|corporation|company|foundation)\b/g, "")
    .replace(/[^a-z0-9]/g, "");
}

/** One CSV cell, with spreadsheet formula injection neutralised. */
export function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r\n]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
