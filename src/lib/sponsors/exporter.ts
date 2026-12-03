// Everything in the app as one spreadsheet that the importer can read back.
import writeXlsxFile from "write-excel-file/node";
import { assertAdmin, audit, type Actor } from "./actor";
import type { Db, Queryable } from "./db";
import { escapeCell, SHEET_COLUMNS } from "./sheet-format";

export type ExportFormat = "xlsx" | "csv";
/** Unescaped text by field key. A missing key is an empty cell. */
export type ExportRow = Partial<Record<string, string>>;

const MONEY = new Set<string>(["pledged", "received"]);
const CONTENT_TYPE: Record<ExportFormat, string> = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv; charset=utf-8",
};
const EXCEL_CELL_LIMIT = 32_767;

/** Cents (as digits) to a plain decimal, without floating point. Zero is an empty cell. */
function decimal(cents: string): string {
  // BigInt(n) instead of n-suffixed literals: the project targets ES2017.
  const value = BigInt(cents);
  if (value === BigInt(0)) return "";
  return `${value / BigInt(100)}.${String(value % BigInt(100)).padStart(2, "0")}`;
}

function byOrganization<T extends { organization_id: string }>(rows: T[]) {
  const map = new Map<string, T[]>();
  for (const row of rows) {
    const list = map.get(row.organization_id);
    if (list) list.push(row);
    else map.set(row.organization_id, [row]);
  }
  return map;
}

/**
 * One company takes as many rows as it has contacts or money records, whichever is more (at least one).
 * Contacts and records sit side by side, each appearing once. Facts about the company itself
 * (status, outreach, follow-up, notes) are only on its first row.
 */
export async function exportRows(q: Queryable): Promise<ExportRow[]> {
  const orgs = await q.query<{ id: string; name: string; website: string; status: string; follow_up_on: string | null; notes: string }>(
    "select id, name, website, status::text, follow_up_on::text, notes from organizations order by name_key, id",
  );
  const contacts = await q.query<{ id: string; organization_id: string; name: string; email: string | null; phone: string; title: string }>(
    "select id, organization_id, name, email, phone, title from contacts order by created_at, id",
  );
  const latest = await q.query<{ organization_id: string; contact_id: string | null; by: string; on: string | null }>(
    `select distinct on (o.organization_id) o.organization_id, o.contact_id,
            coalesce(o.contacted_by_name, u.name) as "by", o.occurred_on::text as "on"
       from outreach o join "user" u on u.id = o.recorded_by
      where o.status <> 'planned'
      order by o.organization_id, o.occurred_on desc nulls last, o.created_at desc, o.id desc`,
  );
  const awards = await q.query<{
    organization_id: string; kind: string; title: string; stage: string; season: string;
    pledged: string; received: string; apply_by: string | null; report_due: string | null;
  }>(
    `select a.organization_id, a.kind::text, a.title, a.stage::text, a.season, a.pledged_cents::text as pledged,
            coalesce((select sum(p.amount_cents) from payments p where p.award_id = a.id), 0)::text as received,
            a.apply_by::text, a.report_due::text
       from awards a order by a.created_at, a.id`,
  );

  const contactsOf = byOrganization(contacts);
  const awardsOf = byOrganization(awards);
  const lastOf = new Map(latest.map((o) => [o.organization_id, o]));

  return orgs.flatMap((org) => {
    const last = lastOf.get(org.id);
    // The person last contacted shares the first row with the outreach, so re-importing links them.
    const people = [...(contactsOf.get(org.id) ?? [])].sort((a, b) => Number(b.id === last?.contact_id) - Number(a.id === last?.contact_id));
    const money = awardsOf.get(org.id) ?? [];
    return Array.from({ length: Math.max(people.length, money.length, 1) }, (_, i) => {
      const row: ExportRow = { name: org.name, website: org.website };
      const c = people[i];
      if (c) Object.assign(row, { contactName: c.name, contactEmail: c.email ?? "", contactPhone: c.phone, contactTitle: c.title });
      if (i === 0) {
        Object.assign(row, {
          status: org.status, contactedBy: last?.by ?? "", contactedOn: last?.on ?? "",
          followUpOn: org.follow_up_on ?? "", notes: org.notes,
        });
      }
      const a = money[i];
      if (a) {
        Object.assign(row, {
          awardKind: a.kind, awardTitle: a.title, awardStage: a.stage, season: a.season,
          pledged: decimal(a.pledged), received: decimal(a.received),
          applyBy: a.apply_by ?? "", reportDue: a.report_due ?? "",
        });
      }
      return row;
    });
  });
}

/** Drops characters that are not allowed in a spreadsheet file, then defuses formulas. */
const safe = (value: string) => escapeCell(value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF\p{Surrogate}]/gu, ""));

export function toCsv(rows: ExportRow[]): string {
  const line = (cells: string[]) => cells.map((c) => `"${safe(c).replace(/"/g, '""')}"`).join(",");
  const lines = [line(SHEET_COLUMNS.map((c) => c.label)), ...rows.map((r) => line(SHEET_COLUMNS.map((c) => r[c.key] ?? "")))];
  // The byte order mark makes Excel read the file as UTF-8.
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

export async function toXlsx(rows: ExportRow[]): Promise<Buffer> {
  const text = (value: string) => ({ type: String, value: safe(value).slice(0, EXCEL_CELL_LIMIT) });
  const header = SHEET_COLUMNS.map((c) => ({ ...text(c.label), fontWeight: "bold" as const }));
  const body = rows.map((row) =>
    SHEET_COLUMNS.map(({ key }) => {
      const value: string = row[key] ?? "";
      if (!value) return null;
      return MONEY.has(key) ? { type: Number, value: Number(value), format: "0.00" } : text(value);
    }),
  );
  return writeXlsxFile([header, ...body], {
    sheet: "Sponsorships",
    stickyRowsCount: 1,
    columns: SHEET_COLUMNS.map((c) => ({ width: c.key === "notes" ? 60 : 22 })),
  }).toBuffer();
}

/** The whole download. Admin only: it holds every contact. Each one is written to the audit log. */
export async function exportSpreadsheet(db: Db, actor: Actor, format: ExportFormat, template: boolean) {
  assertAdmin(actor);
  const { rows, today } = await db.tx(async (q) => {
    // One snapshot, so edits made during the export cannot leave the tables disagreeing.
    await q.query("set transaction isolation level repeatable read");
    const [{ today }] = await q.query<{ today: string }>("select local_date(now())::text as today");
    const rows = template ? [] : await exportRows(q);
    await audit(q, actor.id, "export", "spreadsheet", "", { format, template, rows: rows.length });
    return { rows, today };
  });
  return {
    body: format === "xlsx" ? await toXlsx(rows) : Buffer.from(toCsv(rows), "utf8"),
    filename: `${template ? "sponsorship-template" : `sponsorships-${today}`}.${format}`,
    contentType: CONTENT_TYPE[format],
  };
}
