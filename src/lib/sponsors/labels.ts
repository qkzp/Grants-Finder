export const STATUSES = ["planned", "contacted", "replied", "declined", "sponsored"] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABEL: Record<Status, string> = {
  planned: "Planned",
  contacted: "Contacted",
  replied: "Replied",
  declined: "Declined",
  sponsored: "Sponsored",
};

export const CHANNELS = ["email", "phone", "in_person", "web_form", "other"] as const;
export const CHANNEL_LABEL: Record<(typeof CHANNELS)[number], string> = {
  email: "Email",
  phone: "Phone",
  in_person: "In person",
  web_form: "Web form",
  other: "Other",
};

export const STAGES = ["proposed", "committed", "declined"] as const;
export const STAGE_LABEL: Record<(typeof STAGES)[number], string> = {
  proposed: "Asked, waiting",
  committed: "Committed",
  declined: "Declined",
};
export const KINDS = ["sponsorship", "grant"] as const;
export const KIND_LABEL: Record<(typeof KINDS)[number], string> = { sponsorship: "Sponsorship", grant: "Grant" };

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "date unknown";
  const d = value instanceof Date ? value : new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** Placeholder the importer writes when a spreadsheet row has no program name. Never shown to people. */
export const PLACEHOLDER_TITLE = "Imported from spreadsheet";

/** The program name to show, or "" when it is only the importer's placeholder. */
export function shownTitle(title: string | null | undefined): string {
  const t = (title ?? "").trim();
  return t.toLowerCase() === PLACEHOLDER_TITLE.toLowerCase() ? "" : t;
}
