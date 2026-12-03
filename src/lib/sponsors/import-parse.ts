// Spreadsheet column mapping and value parsing. Pure: used in the browser and on the server.
// Guiding rule: leaving a column unmapped is better than mapping it wrong; people can pick it by hand.
import { KINDS, STAGES, STATUSES, type Status } from "./labels";

// The exporter writes these labels as column titles, so every label must map back to its own key.
export const FIELDS = [
  { key: "name", label: "Company name", required: true },
  { key: "website", label: "Website" },
  { key: "contactName", label: "Contact name" },
  { key: "contactEmail", label: "Contact email" },
  { key: "contactPhone", label: "Contact phone" },
  { key: "contactTitle", label: "Contact title or role" },
  { key: "status", label: "Status" },
  { key: "contactedBy", label: "Contacted by (member)" },
  { key: "contactedOn", label: "Date contacted" },
  { key: "followUpOn", label: "Follow-up date" },
  { key: "pledged", label: "Amount pledged" },
  { key: "received", label: "Amount received" },
  { key: "season", label: "Season or year" },
  { key: "notes", label: "Notes" },
  { key: "awardKind", label: "Sponsorship or grant" },
  { key: "awardTitle", label: "Program name" },
  { key: "awardStage", label: "Money stage" },
  { key: "applyBy", label: "Apply by" },
  { key: "reportDue", label: "Report due" },
] as const;

export type FieldKey = (typeof FIELDS)[number]["key"];
export type ImportRow = Partial<Record<FieldKey, string>>;
export const MAX_ROWS = 3000;
/** Longest company notes, whether typed or imported. */
export const NOTES_MAX = 20_000;
/** Longest text one spreadsheet cell can hold. */
export const CELL_MAX = 32_767;

// ---- Header text ----

const ABBREVIATIONS: Record<string, string> = {
  org: "organization", orgs: "organizations", organisation: "organization", organisations: "organizations",
  co: "company", comp: "company", biz: "business", amt: "amount", dt: "date", yr: "year",
  ph: "phone", phn: "phone", phne: "phone", tel: "phone", telephone: "phone", mobile: "phone", cell: "phone",
  num: "number", no: "number", addr: "address", recd: "received", rcvd: "received", recvd: "received",
  poc: "point of contact", fu: "follow up", followup: "follow up", followups: "follow up",
  emails: "email",
};

// Words that a one-letter slip (or two swapped letters) is corrected to. Only long words, to stay safe.
const VOCABULARY = [
  "company", "organization", "business", "sponsor", "sponsorship", "funder", "website", "contact", "contacted",
  "email", "phone", "number", "address", "status", "member", "assigned", "follow", "amount", "pledge", "pledged",
  "promised", "committed", "received", "season", "notes", "comments", "program", "grant", "deadline", "report",
  "application", "title", "position",
];
// Real words that sit one letter from a vocabulary word and must not be "corrected".
const NOT_TYPOS = new Set([
  "contract", "contracts", "contracted", "state", "states", "order", "grand", "votes", "praised", "statue", "titled",
  "funded", "committee", "reason", "promise",
]);

function oneEditApart(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  if (x.length === y.length) {
    return x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  return x.length > y.length ? x.slice(1) === y : y.slice(1) === x;
}

function fixWord(word: string): string {
  if (Object.hasOwn(ABBREVIATIONS, word)) return ABBREVIATIONS[word];
  if (word.length < 5 || VOCABULARY.includes(word) || NOT_TYPOS.has(word)) return word;
  return VOCABULARY.find((v) => oneEditApart(word, v)) ?? word;
}

/** "E-Mail_Addr." and "emailAddress" both become "email address". */
function normalizeHeader(header: string): string {
  const text = header
    .slice(0, 80)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/\be[\s-]+mail/g, "email")
    .replace(/\bf\/u\b/g, "follow up")
    .replace(/\bweb[\s-]+site/g, "website")
    .replace(/#/g, " number ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return text.split(" ").map(fixWord).join(" ");
}

// ---- Header rules ----

type Candidate = [FieldKey, number];

const ENTITY = "(?:company|companies|organization|organizations|business|sponsor|funder|donor|partner|foundation|vendor)";
// Words that may come before "email", "phone" or "website" without changing what the column is.
const OWNER = "(?:(?:company|organization|business|sponsor|funder|donor|contact|primary|main|work|office|their|point of|person) )*";

const rule = (key: FieldKey, score: number, pattern: string): [FieldKey, number, RegExp] => [key, score, new RegExp(`^(?:${pattern})$`)];

// Matched against the whole normalized header. Higher score wins when two columns could fill the same field.
const RULES = [
  rule("name", 90, `(?:name of |potential |prospective |target )?(?:${ENTITY} (?:or )?)?${ENTITY}(?: name)?`),
  rule("name", 50, "name"),
  rule("website", 90, `${OWNER}(?:website|url|web address|web page|webpage|homepage|home page|domain)(?: url| link| address)?`),
  rule("website", 60, "web"),
  rule("contactName", 90, "(?:(?:primary|main|sponsor|company|business) )?(?:contact (?:name|person|full name)|name of contact|point of contact(?: name)?|representative(?: name)?|rep name)"),
  rule("contactName", 70, "(?:(?:primary|main) )?contact"),
  rule("contactEmail", 90, `${OWNER}email(?: address| id)?(?: 1)?|email of contact`),
  rule("contactEmail", 40, "(?:secondary|other|alternate|alt|second|backup) email(?: address)?|email(?: address)? 2"),
  rule("contactPhone", 90, `${OWNER}phone(?: number)?(?: 1)?`),
  rule("contactPhone", 40, "(?:secondary|other|alternate|alt|second|backup) phone(?: number)?|phone(?: number)? 2"),
  rule("contactTitle", 90, "(?:(?:contact|their|job) )?(?:title|role|position)(?: or role)?"),
  rule("status", 90, "(?:(?:outreach|contact|sponsor|sponsorship|current|lead|company) )?status"),
  rule("status", 70, "(?:(?:outreach|contact|sponsorship|current) )?stage"),
  rule("contactedBy", 90, "(?:contacted|emailed|called|reached out|outreach|asked) by(?: member| whom| who)?|who (?:contacted|emailed|called|reached out)(?: them)?|assigned(?: to| member| person)?|(?:team )?member(?: name| assigned| responsible| contacting)?"),
  rule("contactedBy", 60, "owner|who|point person|student(?: name| assigned| responsible)?|responsible(?: person| member)?"),
  rule("contactedOn", 90, "date (?:(?:first|last) )?(?:contacted|emailed|called|reached out|of contact|of outreach|of first contact|of last contact|email sent|sent)|(?:(?:first|last) )?(?:contact|outreach|email) date|contacted (?:on|date)|(?:email sent|emailed) (?:date|on)|(?:first|last) contacted"),
  rule("contactedOn", 40, "date"),
  rule("followUpOn", 90, "(?:next )?follow up(?: date| on| by| due| due date)?|date (?:to |of |for )?follow up|next contact(?: date)?"),
  rule("pledged", 90, "(?:(?:amount|total|money|dollars) )?(?:pledged|promised|committed)(?: amount| total| usd)?|(?:pledge|commitment)(?: amount| total)?|amount awarded|award amount"),
  rule("received", 90, "(?:(?:amount|total|money|dollars|funds|payment) )?(?:received|paid|raised|collected)(?: amount| total| usd| to date)?|payment amount"),
  rule("season", 90, "season(?: or year| year)?|(?:(?:school|fiscal|sponsorship|competition|funding) )?year|fy"),
  rule("notes", 90, "notes?|comments?|notes (?:and )?comments"),
  rule("notes", 60, "(?:[a-z0-9]+ ){1,3}(?:notes|comments)|remarks|additional info(?:rmation)?"),
  rule("awardKind", 90, "sponsorship or grant|grant or sponsorship|sponsorship grant|grant sponsorship"),
  rule("awardKind", 70, "(?:award|funding|support|sponsorship|opportunity) (?:type|kind|category)"),
  rule("awardTitle", 90, "program (?:name|title)|(?:grant|award) (?:name|title|program)|name of (?:grant|program|award)|(?:grant|funding) opportunity"),
  rule("awardTitle", 55, "program|opportunity(?: name)?"),
  rule("awardStage", 90, "money stage|(?:award|funding|grant|pledge|application) (?:stage|status)"),
  rule("applyBy", 90, "apply by(?: date)?|(?:(?:application|submission|grant|apply) )?deadline|(?:application|submission) (?:due|close|closing)(?: date)?|(?:deadline|due date) (?:to apply|for application)|closing date"),
  rule("reportDue", 90, "(?:(?:final|grant|impact) )?report (?:due|deadline|by)(?: date| on)?|reporting (?:deadline|due|due date)"),
];

const LABELS = new Map<string, FieldKey>(FIELDS.map((f) => [normalizeHeader(f.label), f.key]));
const EXACT = 1000;

function headerCandidates(header: string): Candidate[] {
  const full = normalizeHeader(header);
  const label = LABELS.get(full);
  if (label) return [[label, EXACT]];
  const match = (text: string) => RULES.filter(([, , re]) => re.test(text)).map(([key, score]): Candidate => [key, score]);
  const found = match(full);
  if (found.length) return found;
  // "Amount pledged (USD)": try again without the bracketed remark, at slightly lower confidence.
  const bare = normalizeHeader(header.slice(0, 80).replace(/\([^()]*\)|\[[^[\]]*\]/g, " "));
  return bare && bare !== full ? match(bare).map(([key, score]): Candidate => [key, score - 5]) : [];
}

// ---- Cell values ----

const isEmail = (v: string) => /^(?:mailto:)?<?[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}>?$/i.test(v);
const isUrl = (v: string) => /^(?:https?:\/\/\S+|www\.\S+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|edu|gov|io|us|co)(?:\/\S*)?)$/i.test(v);
const isMoney = (v: string) => /^(?:[$€£]\s?\d[\d,]*(?:\.\d{1,2})?|\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)$/.test(v);
const isDate = (v: string) => parseDate(v) !== null;
const isPhone = (v: string) => /^\+?[\d\s().-]{7,20}(?:\s*(?:x|ext\.?)\s*\d{1,6})?$/i.test(v) && /\d[\s().-]+\d/.test(v) && !isDate(v);
const isYesNo = (v: string) => /^(?:yes|no|y|n|true|false|x|✓|✔)$/i.test(v);
const isChannel = (v: string) => /^(?:e-?mail|phone|call|in[ -]person|visit|letter|mail|web ?form|online|text)$/i.test(v);
const isStatusWord = (v: string) => !isYesNo(v) && guessStatus(v) !== null;
const isStageName = (v: string) => (STAGES as readonly string[]).includes(words(v)) || words(v) === "asked waiting";

interface Column {
  values: string[];
  /** True when at least `ratio` of two or more filled cells pass the test. */
  mostly: (test: (v: string) => boolean, ratio?: number) => boolean;
}

function column(rows: string[][], index: number): Column {
  const values: string[] = [];
  for (const row of rows) {
    const v = String(row[index] ?? "").trim().slice(0, 200);
    if (v) values.push(v);
    if (values.length === 200) break;
  }
  return { values, mostly: (test, ratio = 0.8) => values.length >= 2 && values.filter(test).length >= values.length * ratio };
}

/** Adjusts what the header suggests using what is actually in the column. */
function checkValues(header: string, candidates: Candidate[], col: Column): Candidate[] {
  // Our own export's titles are trusted as they are.
  if (candidates[0]?.[1] === EXACT || col.values.length < 2) return candidates;
  const name = normalizeHeader(header);
  const out: Candidate[] = [];
  for (const [key, score] of candidates) {
    if (key === "name" && col.mostly((v) => isYesNo(v) || isMoney(v) || isDate(v) || isEmail(v) || guessStatus(v) !== null, 0.6)) continue;
    if (key === "contactName") {
      if (col.mostly(isEmail)) out.push(["contactEmail", score]);
      else if (col.mostly(isPhone)) out.push(["contactPhone", score]);
      else if (!col.mostly((v) => isYesNo(v) || isDate(v), 0.6)) out.push([key, score]);
      continue;
    }
    if (key === "contactedBy" && col.mostly((v) => isYesNo(v) || isDate(v) || isChannel(v), 0.6)) continue;
    if (key === "status" && col.mostly((v) => isMoney(v) || isDate(v) || isEmail(v) || isUrl(v), 0.6)) continue;
    if ((key === "pledged" || key === "received") && col.mostly((v) => isYesNo(v) || isDate(v), 0.6)) continue;
    if (key === "awardKind" && !col.mostly((v) => guessKind(v) !== null, 0.5)) continue;
    if (key === "awardStage" && !col.mostly((v) => guessStage(v) !== null, 0.5)) {
      if (col.mostly(isStatusWord)) out.push(["status", 60]);
      continue;
    }
    out.push([key, score]);
  }
  // Headers too vague to use alone, settled by their contents.
  if (name === "stage" && col.mostly(isStageName)) return [["awardStage", 80]];
  if (/^(?:type|kind|category)$/.test(name) && col.mostly((v) => guessKind(v) !== null)) out.push(["awardKind", 60]);
  if (/^(?:contact|contacted|emailed|email sent|outreach|last contact|first contact)$/.test(name) && col.mostly(isDate)) {
    return [["contactedOn", 65]];
  }
  if (/^(?:contacted|outreach|response|result|outcome|progress)$/.test(name) && col.mostly(isStatusWord)) out.push(["status", 55]);
  return out;
}

// Columns about our own members, attachments and the like are never filled in from their contents.
const OFF_LIMITS = /\b(?:cc|bcc|from|fax|our|team|member|student|mentor|coach|advisor|coordinator|assigned|added|logo|drive|folder|proposal|application|form|receipt|invoice|secondary|other|alternate|alt|backup)\b/;

/** Fills fields nobody claimed from columns whose header meant nothing, only when exactly one column fits. */
function inferFromValues(headers: string[], columns: Column[], mapping: Partial<Record<FieldKey, number>>, known: boolean[]) {
  const used = new Set(Object.values(mapping));
  const tests: [FieldKey, (c: Column) => boolean][] = [
    ["contactEmail", (c) => c.mostly(isEmail)],
    ["website", (c) => c.mostly(isUrl)],
    ["status", (c) => c.mostly(isStatusWord) && new Set(c.values.filter(isStatusWord).map(words)).size >= 2],
    ["awardKind", (c) => c.mostly((v) => (KINDS as readonly string[]).includes(words(v)))],
  ];
  for (const [key, test] of tests) {
    if (mapping[key] !== undefined) continue;
    const fits = columns.flatMap((c, i) =>
      !used.has(i) && !known[i] && !OFF_LIMITS.test(normalizeHeader(headers[i])) && test(c) ? [i] : [],
    );
    if (fits.length === 1) {
      mapping[key] = fits[0];
      used.add(fits[0]);
    }
  }
}

/** `rows` are the data rows under the headers. Without them only the headers are used. */
export function guessMapping(headers: string[], rows: string[][] = []): Partial<Record<FieldKey, number>> {
  const titles = headers.map((h) => String(h ?? ""));
  const columns = titles.map((_, i) => column(rows, i));
  const perColumn = titles.map(headerCandidates);
  const choices = perColumn.flatMap((candidates, index) =>
    checkValues(titles[index], candidates, columns[index]).map(([key, score]) => ({ key, score, index })),
  );
  // Best score first; between equals, the column further left.
  choices.sort((a, b) => b.score - a.score || a.index - b.index);
  const mapping: Partial<Record<FieldKey, number>> = {};
  const used = new Set<number>();
  for (const { key, index } of choices) {
    if (mapping[key] !== undefined || used.has(index)) continue;
    mapping[key] = index;
    used.add(index);
  }
  if (rows.length) inferFromValues(titles, columns, mapping, perColumn.map((c) => c.length > 0));
  return mapping;
}

/** Index of the row holding the column titles, skipping title and blank rows above it. 0 when unsure. */
export function findHeaderRow(table: string[][]): number {
  const top = table.slice(0, 30).map((row) => row.map((v) => String(v ?? "").trim()));
  const looksLikeData = (v: string) => isEmail(v) || isUrl(v) || isDate(v) || /^[$€£]\s?\d/.test(v);
  let best = 0;
  let bestCount = 0;
  top.forEach((row, i) => {
    const filled = row.filter(Boolean);
    if (filled.some(looksLikeData)) return;
    const count = new Set(filled.flatMap((v) => headerCandidates(v).map(([key]) => key))).size;
    if (count > bestCount) [best, bestCount] = [i, count];
  });
  if (bestCount >= 2) return best;
  // Few familiar titles: take the first row about as wide as the table, if it does not look like data.
  const width = Math.max(0, ...top.map((row) => row.filter(Boolean).length));
  const wide = top.findIndex((row) => {
    const filled = row.filter(Boolean);
    return filled.length >= Math.max(2, Math.ceil(width / 2)) && !filled.some(looksLikeData);
  });
  if (bestCount === 1 && (wide < 0 || best <= wide)) return best;
  return Math.max(0, wide);
}

// ---- Status, kind, stage ----

/** Lower-case words only. A question mark is kept, so "Sponsored?" is not read as "sponsored". */
function words(value: string): string {
  return value.toLowerCase().replace(/['’]/g, "").replace(/[^\p{L}\p{N}?]+/gu, " ").trim();
}

const wordList = (list: string) => new Set(list.split("|"));

const STATUS_WORDS: Record<Status, Set<string>> = {
  planned: wordList("planned|to contact|to be contacted|tobe contacted|not contacted|not yet contacted|need to contact|needs contact|needs to be contacted|not started|not yet started|not reached out|to email|to be emailed|to call|todo|to do|pending|new|prospect|prospective|lead|identified"),
  contacted: wordList("contacted|emailed|email sent|sent|sent email|letter sent|mailed|called|phoned|reached out|waiting|waiting for reply|waiting for response|waiting on response|waiting to hear back|awaiting reply|awaiting response|no response|no reply|no response yet|no answer|left message|left a message|voicemail|left voicemail|followed up|follow up sent|visited|applied|submitted|application submitted|application sent"),
  replied: wordList("replied|responded|response received|reply received|in talks|in discussion|in discussions|in conversation|discussing|interested|negotiating|considering|meeting scheduled|meeting set"),
  declined: wordList("declined|no|rejected|not interested|denied|turned down|turned us down|said no|not this year|unsuccessful|not funded|not awarded|not approved"),
  sponsored: wordList("sponsored|yes|confirmed|donated|received|committed|pledged|sponsor|sponsoring|awarded|funded|approved|accepted|paid|secured|said yes|check received|payment received|donation received"),
};

export function guessStatus(value: string): Status | null {
  const v = words(value);
  if (!v) return value.trim() ? null : "planned";
  return STATUSES.find((s) => STATUS_WORDS[s].has(v)) ?? null;
}

type Kind = (typeof KINDS)[number];
type Stage = (typeof STAGES)[number];

const KIND_WORDS: Record<Kind, Set<string>> = {
  sponsorship: wordList("sponsorship|sponsorships|sponsor|corporate sponsorship|corporate sponsor|in kind sponsorship"),
  grant: wordList("grant|grants|foundation grant|corporate grant|community grant|education grant|stem grant|grant application"),
};

/** Sponsorship or grant. Null for blank or anything else, including words that could be either. */
export function guessKind(value: string): Kind | null {
  const v = words(value);
  return KINDS.find((k) => KIND_WORDS[k].has(v)) ?? null;
}

const STAGE_WORDS: Record<Stage, Set<string>> = {
  proposed: wordList("proposed|asked|asked waiting|requested|applied|submitted|application submitted|pending|waiting|awaiting decision|under review|in review"),
  committed: wordList("committed|pledged|awarded|approved|confirmed|accepted|funded|received|paid|secured|yes"),
  declined: wordList("declined|rejected|denied|no|not awarded|not funded|not approved|unsuccessful|turned down"),
};

/** Where the money stands. Null for blank or unrecognized words. */
export function guessStage(value: string): Stage | null {
  const v = words(value);
  return STAGES.find((s) => STAGE_WORDS[s].has(v)) ?? null;
}

// ---- Dates ----

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function monthNumber(word: string): number {
  const w = word.toLowerCase();
  if (w === "sept") return 9;
  return MONTHS.findIndex((m) => m === w || m.slice(0, 3) === w) + 1;
}

const fullYear = (text: string) => (text.length === 2 ? (Number(text) >= 90 ? 1900 : 2000) + Number(text) : Number(text));

/**
 * Accepts year-month-day, US-style M/D/YYYY, written month names, and dashed or dotted dates only
 * when day and month cannot be confused. Returns null for anything else.
 */
export function parseDate(value: string): string | null {
  const v = value.trim();
  if (v.length > 60) return null;
  // Written dates may start with a weekday.
  const text = v.replace(/^(?:mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(?:day|sday|nesday|rsday|urday)?\.?,?\s+/i, "");
  let y: number, m: number, d: number;
  let match: RegExpMatchArray | null;
  if ((match = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:(?:T|\s+)\d{1,2}:\d{2}.*)?$/))) {
    [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else if ((match = v.match(/^(\d{4})([/.])(\d{1,2})\2(\d{1,2})$/))) {
    [y, m, d] = [Number(match[1]), Number(match[3]), Number(match[4])];
  } else if ((match = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})(?:\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]m)?)?$/i))) {
    [m, d, y] = [Number(match[1]), Number(match[2]), fullYear(match[3])];
  } else if ((match = v.match(/^(\d{1,2})([-.])(\d{1,2})\2(\d{4})$/))) {
    const [a, b] = [Number(match[1]), Number(match[3])];
    if (a <= 12 && b <= 12 && a !== b) return null;
    [m, d, y] = a > 12 ? [b, a, Number(match[4])] : [a, b, Number(match[4])];
  } else if ((match = text.match(/^([a-z]{3,9})\.?[\s-]+(\d{1,2})(?:st|nd|rd|th)?(?:,\s*|[\s-]+)(\d{4})$/i))) {
    [m, d, y] = [monthNumber(match[1]), Number(match[2]), Number(match[3])];
  } else if ((match = text.match(/^(\d{1,2})(?:st|nd|rd|th)?[\s-]+([a-z]{3,9})\.?(?:,\s*|[\s-]+)(\d{4}|\d{2})$/i))) {
    [d, m, y] = [Number(match[1]), monthNumber(match[2]), fullYear(match[3])];
  } else return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (y < 1990 || y > 2100 || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return date.toISOString().slice(0, 10);
}
