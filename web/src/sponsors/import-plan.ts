/**
 * Turns spreadsheet rows into the records to write. Pure, so it can be tested without Firebase.
 * Safe to run twice: it adds what is missing and fills blanks, and never overwrites what is there.
 */
import { guessKind, guessStage, guessStatus, parseDate, type ImportRow } from "@core/sponsors/import-parse";
import {
  companyInput,
  nameKey,
  parseDollars,
  type Award,
  type AwardInput,
  type Company,
  type CompanyInput,
  type OutreachInput,
} from "./schemas";

type Status = CompanyInput["status"];

/** A company row, plus its record fields only (no ids or timestamps). */
export type PlannedAward = Omit<AwardInput, "companyId" | "companyName"> & { receivedCents: number };

export interface PlannedCompany {
  name: string;
  lines: number[];
  /** Set when the company is already on the list. */
  existingId: string;
  /** The whole record for a new company; only the blanks being filled for an existing one. */
  fields: Partial<CompanyInput>;
  outreach: { id: string; entry: OutreachInput; by: string }[];
  awards: PlannedAward[];
}

export interface Problem {
  line: number;
  message: string;
}

export interface Existing {
  companies: Company[];
  awards: Award[];
}

// Most history entries and money records one company can take from one file (a write batch holds 500).
const MAX_OUTREACH = 200;
const MAX_AWARDS = 100;

const RANK: Record<Status, number> = { planned: 0, contacted: 1, packet_sent: 2, replied: 3, declined: 4, sponsored: 5 };
const AMOUNT = /^\$?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?\s*\$?$/;

const fold = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
/** Names in other alphabets have an empty nameKey, so they fall back to the name itself. */
const companyKey = (name: string) => nameKey(name) || fold(name);
const awardKey = (a: { kind: string; title: string; season: string; pledgedCents: number }) =>
  JSON.stringify([a.kind, fold(a.title), fold(a.season), a.pledgedCents]);

interface Parsed {
  line: number;
  name: string;
  website: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: Status;
  contactedBy: string;
  contactedOn: string;
  followUpOn: string;
  notes: string[];
  award: PlannedAward | null;
}

function parseRow(row: ImportRow, line: number, statusMap: Record<string, Status>, problems: Problem[]): Parsed | null {
  const raw = (key: keyof ImportRow) => String(row[key] ?? "").replaceAll("\0", "").trim();
  const name = raw("name").slice(0, 200).trim();
  if (!name) {
    if (Object.values(row).some((v) => String(v ?? "").trim())) problems.push({ line, message: "No company name, so this row is skipped." });
    return null;
  }
  const notes = raw("notes") ? [raw("notes")] : [];
  const report = (message: string, keep: string) => {
    problems.push({ line, message: `${message} It is kept in the notes.` });
    notes.push(keep);
  };

  const fit = (key: keyof ImportRow, label: string, max: number) => {
    const value = raw(key);
    if (value.length <= max) return value;
    report(`${label} is longer than ${max} characters.`, `${label}: ${value}`);
    return value.slice(0, max).trim();
  };
  const date = (key: keyof ImportRow, label: string) => {
    if (!raw(key)) return "";
    const value = parseDate(raw(key));
    if (!value) report(`${label} "${raw(key)}" is not a date.`, `${label}: ${raw(key)}`);
    return value ?? "";
  };
  const money = (key: keyof ImportRow, label: string) => {
    if (!raw(key)) return 0;
    const value = AMOUNT.test(raw(key)) ? parseDollars(raw(key)) : null;
    if (value === null) report(`${label} "${raw(key)}" is not an amount.`, `${label}: ${raw(key)}`);
    return value ?? 0;
  };
  const word = <T,>(key: keyof ImportRow, label: string, guess: (v: string) => T | null) => {
    if (!raw(key)) return null;
    const value = guess(raw(key));
    if (!value) report(`${label} "${raw(key)}" is not recognized.`, `${label}: ${raw(key)}`);
    return value;
  };

  const emailCell = raw("contactEmail");
  const addresses = emailCell.split(/[\s<>(),;:|/"[\]]+/).filter((t) => companyInput.shape.contactEmail.safeParse(t).success && t);
  const contactEmail = addresses[0] ?? "";
  if (emailCell && emailCell.replace(/^mailto:|[<>]/g, "") !== contactEmail) {
    report(contactEmail ? `Only ${contactEmail} is used from "${emailCell}".` : `"${emailCell}" is not an email address.`, `Email: ${emailCell}`);
  }

  const contactedOn = date("contactedOn", "Date contacted");
  const contactedBy = raw("contactedBy").slice(0, 100);
  const rawStatus = raw("status");
  let status: Status | null = Object.hasOwn(statusMap, rawStatus) ? statusMap[rawStatus] : guessStatus(rawStatus);
  if (!status) {
    status = "planned";
    notes.push(`Status in spreadsheet: ${rawStatus}`);
  }
  // With nothing in the status cell, a date or a person still says the company was contacted.
  if (!rawStatus && (contactedOn || contactedBy)) status = "contacted";
  if (raw("contactTitle")) notes.push(`Contact title: ${raw("contactTitle")}`);

  const pledged = money("pledged", "Amount pledged");
  const received = money("received", "Amount received");
  const kind = word("awardKind", "Sponsorship or grant", guessKind);
  let stage = word("awardStage", "Money stage", guessStage);
  const title = fit("awardTitle", "Program name", 200);
  const season = fit("season", "Season", 40);
  const applyBy = date("applyBy", "Apply-by date");
  const reportDue = date("reportDue", "Report due date");
  // A kind or a stage alone is not a record: some sheets fill one in on every row.
  const hasAward = pledged > 0 || received > 0 || !!title || !!applyBy || !!reportDue || kind === "grant" || !!(kind && stage);
  if (received > 0 && stage && stage !== "committed") {
    problems.push({ line, message: "Money was received, so this is recorded as committed." });
    stage = "committed";
  }

  return {
    line,
    name,
    website: fit("website", "Website", 500),
    contactName: fit("contactName", "Contact name", 200),
    contactEmail,
    contactPhone: fit("contactPhone", "Phone", 60),
    status,
    contactedBy,
    contactedOn,
    followUpOn: date("followUpOn", "Follow-up date"),
    notes,
    award: !hasAward ? null : {
      // Deadlines without a stated kind mean a grant.
      kind: kind ?? (applyBy || reportDue ? "grant" : "sponsorship"),
      stage: received > 0 ? "committed" : (stage ?? (pledged > 0 ? "committed" : status === "declined" ? "declined" : "proposed")),
      title, season, pledgedCents: pledged, receivedCents: received, applyBy, reportDue, inKind: "", notes: "",
    },
  };
}

/** Adds each note not already there, as far as there is room. */
function mergeNotes(current: string, incoming: string[], line: number, problems: Problem[]): string {
  let notes = current;
  let full = false;
  for (const add of incoming.map((n) => n.replace(/\r\n?/g, "\n").trim()).filter(Boolean)) {
    if (notes.includes(add)) continue;
    const joined = notes ? `${notes}\n${add}` : add;
    if (joined.length <= 4000) notes = joined;
    else {
      full = true;
      // Keep as much of a first long note as fits, instead of dropping all of it.
      if (!notes) notes = add.slice(0, 4000).trim();
    }
  }
  if (full) problems.push({ line, message: "Notes are longer than 4000 characters, so some text is left out. Keep your file." });
  return notes;
}

/** `lines` gives each row's number in the file, for messages. */
export function planImport(rows: ImportRow[], lines: number[], statusMap: Record<string, Status>, existing: Existing) {
  const problems: Problem[] = [];
  const groups = new Map<string, Parsed[]>();
  rows.forEach((row, i) => {
    const parsed = parseRow(row, lines[i] ?? i + 2, statusMap, problems);
    if (!parsed) return;
    const key = companyKey(parsed.name);
    groups.set(key, [...(groups.get(key) ?? []), parsed]);
  });

  const onList = new Map(existing.companies.map((c) => [companyKey(c.name), c]));
  const companies: PlannedCompany[] = [];
  for (const [key, group] of groups) {
    const [first] = group;
    const found = onList.get(key);
    const pick = (field: "website" | "contactName" | "contactEmail" | "contactPhone" | "followUpOn") =>
      group.find((r) => r[field])?.[field] ?? "";

    // The first person named is the contact; the others are kept in the notes.
    const main = group.find((r) => r.contactName || r.contactEmail) ?? first;
    const contact = {
      contactName: main.contactName,
      contactEmail: main.contactEmail,
      contactPhone: main.contactPhone || (group.find((r) => !r.contactName && !r.contactEmail && r.contactPhone)?.contactPhone ?? ""),
    };
    const held = found?.contactName || found?.contactEmail ? found : contact;
    const others = group
      .filter((r) => (r.contactName || r.contactEmail) &&
        !(r.contactEmail && fold(r.contactEmail) === fold(held.contactEmail)) &&
        !(r.contactName && fold(r.contactName) === fold(held.contactName)))
      .map((r) => `Other contact: ${[r.contactName, r.contactEmail, r.contactPhone].filter(Boolean).join(", ")}`);
    const notes = [
      ...group.flatMap((r) => r.notes),
      ...others,
      // Without a date there is no history entry to hold the name.
      ...group.filter((r) => r.contactedBy && !r.contactedOn).map((r) => `Contacted by: ${r.contactedBy}`),
    ];

    const seen = new Map<string, number>();
    for (const a of existing.awards) if (a.companyId === found?.id) seen.set(awardKey(a), (seen.get(awardKey(a)) ?? 0) + 1);
    const inFile = new Map<string, number>();
    const awards: PlannedAward[] = [];
    for (const row of group) {
      if (!row.award) continue;
      const signature = awardKey(row.award);
      const firstLine = inFile.get(signature);
      if (firstLine !== undefined) {
        problems.push({ line: row.line, message: `Same money record as row ${firstLine}, so it is counted once.` });
        continue;
      }
      inFile.set(signature, row.line);
      const already = seen.get(signature) ?? 0;
      if (already > 0) seen.set(signature, already - 1);
      else awards.push(row.award);
    }

    const history = new Map<string, PlannedCompany["outreach"][number]>();
    for (const r of group) {
      if (!r.contactedOn) continue;
      const status = r.status === "planned" ? "contacted" : r.status;
      // The same date and person always get the same id, so a second import does not repeat it.
      const id = `import-${r.contactedOn}-${encodeURIComponent(fold(r.contactedBy)).slice(0, 100)}`;
      const note = r.contactedBy ? `Imported from spreadsheet. Contacted by ${r.contactedBy}.` : "Imported from spreadsheet.";
      history.set(id, { id, by: r.contactedBy, entry: { occurredOn: r.contactedOn, channel: "other", status, note } });
    }

    const committed = awards.some((a) => a.stage === "committed");
    const status = group.map((r) => r.status).reduce((a, b) => (RANK[b] > RANK[a] ? b : a), (committed ? "sponsored" : "planned") as Status);

    let fields: Partial<CompanyInput>;
    if (found) {
      const wanted = { website: pick("website"), followUpOn: pick("followUpOn"), ...contact };
      fields = {};
      // A different person's phone or email must not be joined to the contact already there.
      const samePerson = !(found.contactName || found.contactEmail) ||
        fold(found.contactEmail) === fold(contact.contactEmail) && !!contact.contactEmail ||
        fold(found.contactName) === fold(contact.contactName) && !!contact.contactName;
      for (const field of Object.keys(wanted) as (keyof typeof wanted)[]) {
        if (field.startsWith("contact") && !samePerson) continue;
        if (!found[field] && wanted[field]) fields[field] = wanted[field];
      }
      const merged = mergeNotes(found.notes, notes, first.line, problems);
      if (merged !== found.notes) fields.notes = merged;
      if (found.status === "planned" && status !== "planned") fields.status = status;
    } else {
      fields = {
        name: first.name, website: pick("website"), ...contact,
        notes: mergeNotes("", notes, first.line, problems), status, followUpOn: pick("followUpOn"),
      };
    }

    if (history.size > MAX_OUTREACH || awards.length > MAX_AWARDS) {
      problems.push({ line: first.line, message: `${first.name} has too many rows to take them all. Split the file.` });
    }
    companies.push({
      name: found?.name ?? first.name,
      lines: group.map((r) => r.line),
      existingId: found?.id ?? "",
      fields,
      outreach: [...history.values()].slice(0, MAX_OUTREACH),
      awards: awards.slice(0, MAX_AWARDS),
    });
  }
  problems.sort((a, b) => a.line - b.line);
  return { companies, problems };
}
