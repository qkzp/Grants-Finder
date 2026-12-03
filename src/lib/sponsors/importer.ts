// Importing a spreadsheet (an old one, or the app's own export): preview first, then commit.
// Safe to run twice: it adds what is missing and never changes or repeats what is there.
import { assertAdmin, audit, type Actor } from "./actor";
import type { Db, Queryable } from "./db";
import { describeOrganizations } from "./duplicates";
import { UserError } from "./errors";
import { FIELDS, guessKind, guessStage, guessStatus, MAX_ROWS, NOTES_MAX, parseDate, type ImportRow } from "./import-parse";
import type { KINDS, STAGES, Status } from "./labels";
import { domainOf, normalizeEmail, normalizeName } from "./match";
import { parseCents } from "./money";
import { insertContact, lockOrganizationCreation } from "./orgs";

type Kind = (typeof KINDS)[number];
type Stage = (typeof STAGES)[number];

/** The sponsorship or grant a row describes. null in kind or stage: the file did not say. */
interface ParsedAward {
  kind: Kind | null; stage: Stage | null; title: string; season: string;
  pledged: number; received: number; applyBy: string | null; reportDue: string | null;
}

interface Parsed {
  line: number; // row number in the spreadsheet
  name: string; website: string;
  contactName: string; contactEmail: string; contactPhone: string; contactTitle: string;
  status: Status; saidPlanned: boolean; contactedBy: string; contactedOn: string | null; followUpOn: string | null;
  award: ParsedAward | null; notes: string;
}

export interface ImportGroup {
  key: string;
  name: string;
  lines: number[];
  existing: { id: string; name: string; level: "match" | "possible"; who: string | null }[];
  /** null: a person has to decide. Otherwise "new", "skip" or the id of an existing company. */
  suggested: string | null;
}

export interface ImportPreview {
  groups: ImportGroup[];
  problems: { line: number; message: string }[];
  rows: number;
}

// The longest values the edit forms accept. Anything longer could never be saved again.
const LIMITS: Partial<Record<keyof ImportRow, number>> = {
  name: 200, website: 500, contactName: 200, contactPhone: 60, contactTitle: 200, contactedBy: 200, awardTitle: 200, season: 40,
};

/** Plain amounts only: "12,50" or "100 200" must not turn into 1250 or 100200. */
const AMOUNT = /^[$€£]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?\s*[$€£]?$/;

/** The complete addresses in a cell, and whether the cell holds anything that only looks like one. */
function addresses(cell: string) {
  const tokens = cell.split(/[\s<>(),;:|/"\[\]]+/).map((t) => t.replace(/\.+$/, "")).filter((t) => t.includes("@"));
  const good = tokens.filter((t) => normalizeEmail(t) === t.toLowerCase());
  return { good: [...new Set(good.map((t) => t.toLowerCase()))], bad: good.length < tokens.length };
}

/** `lines` gives each row's number in the file; without it the first row is row 2, under the titles. */
function parseRows(rows: ImportRow[], statusMap: Record<string, Status>, lines?: number[]) {
  const parsed: Parsed[] = [];
  const problems: ImportPreview["problems"] = [];
  rows.forEach((row, i) => {
    const line = lines?.[i] ?? i + 2;
    const raw = (k: keyof ImportRow) => String(row[k] ?? "").replaceAll("\0", "").trim();
    const text = (k: keyof ImportRow) => raw(k).slice(0, LIMITS[k] ?? 4000).trim();
    const name = text("name");
    if (!normalizeName(name)) {
      if (Object.values(row).some((v) => String(v ?? "").trim())) problems.push({ line, message: "No company name, so this row is skipped." });
      return;
    }
    const notes = raw("notes") ? [raw("notes").slice(0, NOTES_MAX)] : [];
    if (raw("notes").length > NOTES_MAX) problems.push({ line, message: `Notes are longer than ${NOTES_MAX} characters, so the end is left out.` });
    for (const [k, max] of Object.entries(LIMITS) as [keyof ImportRow, number][]) {
      if (raw(k).length <= max) continue;
      const { label } = FIELDS.find((f) => f.key === k)!;
      problems.push({ line, message: `${label} is longer than ${max} characters. It is shortened, with the full text in the notes.` });
      notes.push(`${label}: ${raw(k)}`);
    }
    const date = (k: "contactedOn" | "followUpOn" | "applyBy" | "reportDue", label: string) => {
      if (!text(k)) return null;
      const value = parseDate(text(k));
      if (!value) {
        problems.push({ line, message: `${label} "${text(k)}" is not a date. It will be kept in the notes.` });
        notes.push(`${label}: ${text(k)}`);
      }
      return value;
    };
    const money = (k: "pledged" | "received", label: string) => {
      if (!text(k)) return 0;
      const value = AMOUNT.test(text(k)) ? parseCents(text(k)) : null;
      if (value === null) {
        problems.push({ line, message: `${label} "${text(k)}" is not an amount. It will be kept in the notes.` });
        notes.push(`${label}: ${text(k)}`);
      }
      return value ?? 0;
    };
    const rawStatus = text("status");
    let status = Object.hasOwn(statusMap, rawStatus) ? statusMap[rawStatus] : guessStatus(rawStatus);
    if (!status) {
      status = "planned";
      notes.push(`Status in spreadsheet: ${rawStatus}`);
    }
    const emailCell = text("contactEmail");
    const { good, bad } = addresses(emailCell);
    const email = good[0] ?? "";
    if (emailCell && (bad || good.length !== 1)) {
      const message = email
        ? `"${emailCell}" holds more than one address. Only ${email} is used; the cell is kept in the notes.`
        : `"${emailCell}" is not an email address. It will be kept in the notes.`;
      problems.push({ line, message });
      notes.push(`Email: ${emailCell}`);
    }
    // A contact needs a name or an address, so a number on its own goes to the notes.
    if (!text("contactName") && !email) {
      if (text("contactPhone")) notes.push(`Phone: ${text("contactPhone")}`);
      if (text("contactTitle")) notes.push(`Contact title: ${text("contactTitle")}`);
    }
    const contactedOn = date("contactedOn", "Date contacted");
    const followUpOn = date("followUpOn", "Follow-up date");
    // With nothing in the status cell, a date or a person still says the company was contacted.
    if (!rawStatus && (contactedOn || text("contactedBy"))) status = "contacted";
    const pledged = money("pledged", "Amount pledged");
    const received = money("received", "Amount received");
    const word = <T,>(k: "awardKind" | "awardStage", label: string, guess: (v: string) => T | null) => {
      if (!text(k)) return null;
      const value = guess(text(k));
      if (!value) {
        problems.push({ line, message: `${label} "${text(k)}" is not recognized. It will be kept in the notes.` });
        notes.push(`${label}: ${text(k)}`);
      }
      return value;
    };
    const kind: Kind | null = word("awardKind", "Sponsorship or grant", guessKind);
    let stage: Stage | null = word("awardStage", "Money stage", guessStage);
    const title = text("awardTitle");
    const applyBy = date("applyBy", "Apply-by date");
    const reportDue = date("reportDue", "Report due date");
    // A kind or a stage alone is not a record: some sheets fill one in on every row.
    const hasAward = pledged > 0 || received > 0 || !!title || !!applyBy || !!reportDue || kind === "grant" || !!(kind && stage);
    // Money can only be recorded on a committed award.
    if (received > 0 && stage && stage !== "committed") {
      problems.push({ line, message: "Money was received, so this is recorded as committed." });
      stage = "committed";
    }
    parsed.push({
      line, name, saidPlanned: !!rawStatus && status === "planned", website: text("website"), contactName: text("contactName"), contactEmail: email,
      contactPhone: text("contactPhone"), contactTitle: text("contactTitle"), status, contactedBy: text("contactedBy"),
      contactedOn, followUpOn, notes: notes.join("\n"),
      award: hasAward ? { kind, stage, title, season: text("season"), pledged, received, applyBy, reportDue } : null,
    });
  });
  return { parsed, problems };
}

const exactName = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

/**
 * Rows that share a name or a company domain are one company. Rows carrying the exact names of two
 * different companies already on the list stay apart, even when those companies share a domain.
 */
function groupRows(parsed: Parsed[], onList: (row: Parsed) => string | undefined) {
  const groups: { rows: Parsed[]; org?: string }[] = [];
  const byKey = new Map<string, (typeof groups)[number][]>();
  for (const row of parsed) {
    const org = onList(row);
    const keys = [`n:${normalizeName(row.name).replace(/ /g, "")}`];
    for (const d of [domainOf(row.website), domainOf(row.contactEmail)]) if (d) keys.push(`d:${d}`);
    if (org) keys.unshift(`o:${org}`);
    let group: (typeof groups)[number] | undefined;
    for (const k of keys) if ((group = byKey.get(k)?.find((g) => !org || !g.org || g.org === org))) break;
    if (!group) groups.push((group = { rows: [] }));
    group.org ??= org;
    group.rows.push(row);
    for (const k of keys) {
      const list = byKey.get(k) ?? byKey.set(k, []).get(k)!;
      if (!list.includes(group)) list.push(group);
    }
  }
  return groups;
}

async function buildPreview(q: Queryable, rows: ImportRow[], statusMap: Record<string, Status>, lines?: number[]) {
  if (rows.length > MAX_ROWS) throw new UserError(`Import at most ${MAX_ROWS} rows at a time. Split the file and import each part.`);
  const { parsed, problems } = parseRows(rows, statusMap, lines);
  // Load what exists once, instead of querying for every row.
  const orgs = await q.query<{ id: string; name: string; name_key: string; domain: string | null }>(
    "select id, name, name_key, domain from organizations",
  );
  const byName = new Map<string, string | null>(); // null: more than one company has this exact name
  for (const o of orgs) byName.set(exactName(o.name), byName.has(exactName(o.name)) ? null : o.id);
  const clusters = groupRows(parsed, (r) => byName.get(exactName(r.name)) ?? undefined);
  const grouped = clusters.map((c) => c.rows);
  const contacts = await q.query<{ organization_id: string; email: string | null; email_domain: string | null }>(
    "select organization_id, email, email_domain from contacts where email is not null",
  );
  const exact = new Map<string, Set<string>>();
  const index = (key: string, id: string) => (exact.get(key) ?? exact.set(key, new Set()).get(key)!).add(id);
  for (const o of orgs) {
    index(`n:${o.name_key.replace(/ /g, "")}`, o.id);
    if (o.domain) index(`d:${o.domain}`, o.id);
  }
  for (const c of contacts) {
    index(`e:${c.email}`, c.organization_id);
    if (c.email_domain) index(`d:${c.email_domain}`, c.organization_id);
  }
  const names = [...new Set(parsed.map((r) => normalizeName(r.name)))];
  const similar = await q.query<{ n: string; id: string }>(
    `select n, o.id from unnest($1::text[]) as n
       join organizations o on o.name_key % n
      where similarity(o.name_key, n) >= 0.45 or o.name_key like n || ' %' or n like o.name_key || ' %'`,
    [names],
  );

  const hits = grouped.map((group) => {
    const found = new Map<string, "match" | "possible">();
    for (const r of group) {
      const email = normalizeEmail(r.contactEmail);
      const keys = [`n:${normalizeName(r.name).replace(/ /g, "")}`, email && `e:${email}`,
        domainOf(r.website) && `d:${domainOf(r.website)}`, domainOf(r.contactEmail) && `d:${domainOf(r.contactEmail)}`];
      for (const k of keys) if (k) exact.get(k)?.forEach((id) => found.set(id, "match"));
      for (const s of similar) if (s.n === normalizeName(r.name) && !found.has(s.id)) found.set(s.id, "possible");
    }
    return found;
  });

  const allIds = [...new Set(hits.flatMap((h) => [...h.keys()]))];
  const details = new Map((allIds.length ? await describeOrganizations(q, allIds) : []).map((d) => [d.id, d]));

  const groups: ImportGroup[] = grouped.map((group, i) => {
    const existing = [...hits[i]].map(([id, level]) => {
      const d = details.get(id)!;
      return { id, name: d.name, level, who: d.claimedBy ?? d.lastBy };
    });
    const matches = existing.filter((e) => e.level === "match");
    return {
      key: `${group[0].line}`,
      name: group[0].name,
      lines: group.map((r) => r.line),
      existing,
      // The one company with exactly this name wins over others that merely share a domain or email.
      suggested: !existing.length ? "new" : (clusters[i].org ?? (matches.length === 1 ? matches[0].id : null)),
    };
  });
  for (const group of grouped) {
    problems.push(...awardRows(group).problems);
    // Only one name survives, so say when differently named rows are being joined.
    const other = group.find((r) => normalizeName(r.name).replace(/ /g, "") !== normalizeName(group[0].name).replace(/ /g, ""));
    if (other) {
      problems.push({ line: other.line, message: `"${other.name}" shares a web or email domain with "${group[0].name}", so they are treated as one company.` });
    }
  }
  problems.sort((a, b) => a.line - b.line);
  return { preview: { groups, problems, rows: parsed.length } satisfies ImportPreview, grouped };
}

export async function previewImport(db: Db, actor: Actor, rows: ImportRow[], statusMap: Record<string, Status>, lines?: number[]) {
  assertAdmin(actor);
  return (await buildPreview(db, rows, statusMap, lines)).preview;
}

const RANK: Record<Status, number> = { planned: 0, contacted: 1, replied: 2, declined: 3, sponsored: 4 };

const GENERIC_TITLE = "Imported from spreadsheet";
const fold = (value: string) => value.trim().slice(0, 4000).replace(/\s+/g, " ").toLowerCase().trim();
const titleKey = (title: string) => (fold(title) === fold(GENERIC_TITLE) ? "" : fold(title));

/**
 * The money records one company's rows describe. A file that names the kind, stage or title lists each
 * record once, so two alike are two records, unless the whole thing repeats for the same person. A
 * plain old sheet often repeats an amount on every contact's row, so there it counts once.
 */
function awardRows(group: Parsed[]) {
  const rows: (Parsed & { award: ParsedAward })[] = [];
  const problems: ImportPreview["problems"] = [];
  const seen = new Map<string, { line: number; people: Set<string> }>();
  for (const r of group) {
    const a = r.award;
    if (!a) continue;
    const signature = JSON.stringify([a.kind, a.stage, titleKey(a.title), fold(a.season), a.pledged, a.received, a.applyBy, a.reportDue]);
    const person = normalizeEmail(r.contactEmail) ?? fold(r.contactName);
    const first = seen.get(signature);
    if (!first) seen.set(signature, { line: r.line, people: new Set([person]) });
    else if (!(a.kind || a.stage || a.title) || (person && first.people.has(person))) {
      problems.push({ line: r.line, message: `Same money record as row ${first.line}, so it is counted once.` });
      continue;
    } else {
      first.people.add(person);
      problems.push({ line: r.line, message: `Same money record as row ${first.line}. Both are kept; if it is a repeat, remove one.` });
    }
    rows.push({ ...r, award: a });
  }
  return { rows, problems };
}

interface ExistingAward {
  id: string; kind: Kind; title: string; season: string; stage: Stage;
  pledged: number; received: number; apply_by: string | null; report_due: string | null;
}

/** When a row and a record are the same thing. Strictest first, so each row claims its own record. */
const SAME_AWARD: ((row: ParsedAward, has: ExistingAward) => boolean)[] = [
  (a, e) => fold(a.title) === fold(e.title) && a.pledged === e.pledged && a.received === e.received
    && (!a.stage || a.stage === e.stage) && a.applyBy === e.apply_by && a.reportDue === e.report_due,
  (a, e) => titleKey(a.title) === titleKey(e.title) && a.pledged === e.pledged,
  // A titled record whose amount has changed since the file was made.
  (a, e) => !!a.title && fold(a.title) === fold(e.title),
  // A row with no title, against a record someone has since named.
  (a, e) => !titleKey(a.title) && a.pledged === e.pledged,
];

/** Adds the money records that are not there yet. Records already there are never changed. */
async function importAwards(q: Queryable, actor: Actor, orgId: string, group: Parsed[], next: () => number) {
  const existing = await q.query<ExistingAward>(
    `select a.id, a.kind, a.title, a.season, a.stage, a.pledged_cents::float8 as pledged,
            coalesce((select sum(amount_cents) from payments p where p.award_id = a.id), 0)::float8 as received,
            a.apply_by::text, a.report_due::text
       from awards a where a.organization_id = $1 order by a.created_at, a.id`,
    [orgId],
  );
  let missing = awardRows(group).rows;
  for (const same of SAME_AWARD) {
    missing = missing.filter(({ award: a }) => {
      const i = existing.findIndex((e) => (!a.kind || a.kind === e.kind) && fold(a.season) === fold(e.season) && same(a, e));
      if (i >= 0) existing.splice(i, 1); // one record answers for one row
      return i < 0;
    });
  }

  let committed = 0;
  for (const { award: a, status } of missing) {
    // Deadlines without a stated kind mean a grant.
    const kind: Kind = a.kind ?? (a.applyBy || a.reportDue ? "grant" : "sponsorship");
    const stage: Stage = a.stage ?? (a.pledged > 0 || a.received > 0 ? "committed" : status === "declined" ? "declined" : "proposed");
    const [{ id }] = await q.query<{ id: string }>(
      `insert into awards (organization_id, kind, title, season, stage, pledged_cents, apply_by, report_due, created_by, updated_by, created_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9, now() + $10::int * interval '1 microsecond') returning id`,
      [orgId, kind, a.title || GENERIC_TITLE, a.season, stage, a.pledged, a.applyBy, a.reportDue, actor.id, next()],
    );
    // Parsing already made any row with money received committed, as the database requires.
    if (a.received > 0) {
      await q.query("insert into payments (award_id, amount_cents, received_on, note, recorded_by) values ($1,$2,null,'Imported',$3)", [
        id, a.received, actor.id,
      ]);
    }
    if (stage === "committed") committed++;
  }
  return { added: missing.length, committed };
}

/** `before` is the status of a company that was already on the list, or null for a new one. */
async function importRow(
  q: Queryable, actor: Actor, orgId: string, r: Parsed, before: Status | null, counts: { outreach: number }, next: () => number,
) {
  const contact = { name: r.contactName, email: r.contactEmail, phone: r.contactPhone, title: r.contactTitle };
  const email = normalizeEmail(r.contactEmail);
  const [known] = await q.query<{ id: string }>(
    `select id from contacts where organization_id = $1
       and (($2::text is not null and email = $2)
            or ($2::text is null and $3 <> '' and (lower(trim(name)) = lower($3) or ($4 <> '' and name_key = $4))))
      limit 1`,
    [orgId, email, r.contactName, normalizeName(r.contactName)],
  );
  let contactId: string | null = known?.id ?? null;
  if (!known) {
    contactId = await insertContact(q, actor.id, orgId, contact);
    // Everything in one import shares now(); this keeps the file's order for lists and exports.
    if (contactId) await q.query("update contacts set created_at = now() + $2::int * interval '1 microsecond' where id = $1", [contactId, next()]);
  }

  // "Planned" or "to contact" beside a name and no date is an assignment, not a contact.
  if (r.status === "planned" && !r.contactedOn && (r.saidPlanned || !r.contactedBy)) return;
  const status: Status = r.status === "planned" ? "contacted" : r.status;
  // A bare status word about a company already listed is news only if nothing there says it yet.
  if (before && !r.contactedOn && !r.contactedBy) {
    if (before === r.status) return;
    const [said] = await q.query("select 1 from outreach where organization_id = $1 and status = $2 limit 1", [orgId, status]);
    if (said) return;
  }
  // With a date or a person, those and the contact identify the entry. Status is not compared then: the
  // export writes the company's current status, which need not be what this entry said.
  const [same] = await q.query(
    `select 1 from outreach t
       join "user" u on u.id = t.recorded_by
       left join contacts k on k.id = t.contact_id
       left join contacts mine on mine.id = $5::uuid
      where t.organization_id = $1 and t.occurred_on is not distinct from $2::date
        and ($4 = '' or lower(trim(coalesce(t.contacted_by_name, u.name))) = lower($4))
        and ($6::boolean or t.status = $3)
        and (k.id is null or mine.id is null or k.id = mine.id or (k.name = mine.name and k.email is not distinct from mine.email))`,
    [orgId, r.contactedOn, status, r.contactedBy || (r.contactedOn ? "" : "Unknown (imported)"), contactId, !!(r.contactedOn || r.contactedBy)],
  );
  if (same) return;
  await q.query(
    `insert into outreach (organization_id, contact_id, recorded_by, contacted_by_name, occurred_on, channel, status, note)
     values ($1,$2,$3,$4,$5,'other',$6,'Imported from spreadsheet')`,
    [orgId, contactId, actor.id, r.contactedBy || "Unknown (imported)", r.contactedOn, status],
  );
  counts.outreach++;
}

/** Adds each piece of text the notes do not already hold as whole lines, as far as there is room. */
function mergeNotes(current: string, incoming: string[]) {
  const plain = (s: string) => s.replace(/\r\n?/g, "\n").trim();
  let notes = current;
  let leftOut = 0;
  for (const add of incoming.map(plain).filter(Boolean)) {
    if (`\n${plain(notes)}\n`.includes(`\n${add}\n`)) continue;
    const joined = notes ? `${plain(notes)}\n${add}` : add;
    if (joined.length > NOTES_MAX) leftOut++;
    else notes = joined;
  }
  return { notes, leftOut };
}

/** decisions: group key -> "new", "skip" or an existing company id. */
export async function commitImport(
  db: Db, actor: Actor, rows: ImportRow[], statusMap: Record<string, Status>, decisions: Record<string, string>, lines?: number[],
) {
  assertAdmin(actor);
  return db.tx(async (q) => {
    await lockOrganizationCreation(q);
    const { preview, grouped } = await buildPreview(q, rows, statusMap, lines);
    const counts: { created: number; merged: number; skipped: number; outreach: number; awards: number; notesLeftOut?: number } = {
      created: 0, merged: 0, skipped: 0, outreach: 0, awards: 0,
    };
    let order = 0;
    const nextOrder = () => ++order;

    for (const [i, group] of preview.groups.entries()) {
      const choice = decisions[group.key] ?? group.suggested;
      if (!choice) throw new UserError(`Choose what to do with "${group.name}" (row ${group.lines[0]}).`);
      if (choice === "skip") {
        counts.skipped++;
        continue;
      }
      const groupRowsList = grouped[i];
      let orgId = choice;
      if (choice === "new") {
        const first = groupRowsList[0];
        const website = groupRowsList.find((r) => r.website)?.website ?? "";
        const domain = domainOf(website) ?? groupRowsList.map((r) => domainOf(r.contactEmail)).find(Boolean) ?? null;
        [{ id: orgId }] = await q.query<{ id: string }>(
          `insert into organizations (name, name_key, website, domain, created_by, updated_by) values ($1,$2,$3,$4,$5,$5) returning id`,
          [first.name, normalizeName(first.name), website, domain, actor.id],
        );
        counts.created++;
      } else {
        if (!group.existing.some((e) => e.id === choice)) throw new UserError(`The list changed. Check the file again before importing.`);
        counts.merged++;
      }
      const [org] = await q.query<{ status: Status; follow_up_on: string | null; notes: string }>(
        "select status, follow_up_on::text, notes from organizations where id = $1",
        [orgId],
      );

      for (const r of groupRowsList) await importRow(q, actor, orgId, r, choice === "new" ? null : org.status, counts, nextOrder);
      const awards = await importAwards(q, actor, orgId, groupRowsList, nextOrder);
      counts.awards += awards.added;

      // Money already on record says nothing new; only a commitment added now makes a company a sponsor.
      const status = groupRowsList.map((r) => r.status)
        .reduce((a, b) => (RANK[b] > RANK[a] ? b : a), (awards.committed ? "sponsored" : "planned") as Status);
      const followUp = groupRowsList.map((r) => r.followUpOn).filter(Boolean).sort()[0] ?? null;
      // Existing records keep what people have entered since; imports only fill gaps.
      const merged = mergeNotes(org.notes, groupRowsList.map((r) => r.notes));
      if (merged.leftOut) counts.notesLeftOut = (counts.notesLeftOut ?? 0) + merged.leftOut;
      const next = [
        org.status === "planned" ? status : org.status,
        org.follow_up_on ?? followUp,
        merged.notes,
      ];
      if (next[0] !== org.status || next[1] !== org.follow_up_on || next[2] !== org.notes) {
        await q.query(
          "update organizations set status = $2, follow_up_on = $3, notes = $4, updated_by = $5, updated_at = now() where id = $1",
          [orgId, ...next, actor.id],
        );
      }
    }
    await audit(q, actor.id, "import", "spreadsheet", "", counts);
    return counts;
  });
}
