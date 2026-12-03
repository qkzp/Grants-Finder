// Ported from the tracker's tests/exporter.test.ts. Made-up fixtures only.
// Not ported here (they need the intake importer): the column-to-import mapping check, and the
// round trips that import the export back into an app.
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import Papa from "papaparse";
import { readSheet } from "read-excel-file/node";
import type { Actor } from "../../src/lib/sponsors/actor";
import type { Db } from "../../src/lib/sponsors/db";
import { exportRows, exportSpreadsheet, toCsv, toXlsx, type ExportRow } from "../../src/lib/sponsors/exporter";
import { escapeCell, SHEET_COLUMNS, unescapeCell } from "../../src/lib/sponsors/sheet-format";
import { assertMatches, freshDb } from "./helpers";

const admin: Actor = { id: "u-admin", name: "Test Admin", email: "admin@test.example", role: "admin" };
const member: Actor = { id: "u-ann", name: "Test Ann", email: "ann@test.example", role: "member" };
const labels: string[] = SHEET_COLUMNS.map((c) => c.label);
const keys: string[] = SHEET_COLUMNS.map((c) => c.key);

async function insert(db: Db, sql: string, params: unknown[]) {
  const [row] = await db.query<{ id: string }>(`${sql} returning id`, params);
  return row.id;
}
const addOrg = (db: Db, name: string, status = "planned", notes = "", website = "") =>
  insert(db, "insert into organizations (name, name_key, website, notes, status, created_by, updated_by) values ($1,$2,$3,$4,$5::org_status,$6,$6)",
    [name, name.replace(/^=/, "").toLowerCase(), website, notes, status, admin.id]);
const addContact = (db: Db, org: string, name: string, email: string | null, phone = "") =>
  insert(db, "insert into contacts (organization_id, name, name_key, email, phone, created_by) values ($1::uuid,$2,$3,$4,$5,$6)",
    [org, name, name.toLowerCase(), email, phone, admin.id]);
const addAward = (db: Db, org: string, kind: string, title: string, stage: string, cents: number, season: string) =>
  insert(db, `insert into awards (organization_id, kind, title, stage, pledged_cents, season, apply_by, report_due, created_by, updated_by)
     values ($1::uuid,$2::award_kind,$3,$4::award_stage,$5,$6,'2026-02-01','2026-09-30',$7,$7)`, [org, kind, title, stage, cents, season, admin.id]);
const pay = (db: Db, award: string, cents: number) =>
  db.query("insert into payments (award_id, amount_cents, recorded_by) values ($1::uuid,$2,$3)", [award, cents, admin.id]);
const outreach = (db: Db, org: string, contact: string | null, by: string | null, on: string, status: string) =>
  db.query("insert into outreach (organization_id, contact_id, recorded_by, contacted_by_name, occurred_on, status) values ($1::uuid,$2::uuid,$3,$4,$5::date,$6::org_status)",
    [org, contact, member.id, by, on, status]);

let db: Db;
let close: () => Promise<void>;
let rows: ExportRow[];

before(async () => {
  ({ db, close } = await freshDb([admin, member]));
  const maple = await addOrg(db, "Maple Fixture", "sponsored", 'Likes "robots",\nand commas', "https://maplefixture.com");
  await addContact(db, maple, "Pat One", "pat@maplefixture.com", "+1 302 555 0100");
  const sam = await addContact(db, maple, "Sam Two", "sam@maplefixture.com");
  const first = await addAward(db, maple, "sponsorship", "Season support", "committed", 123_405, "2025");
  await pay(db, first, 29);
  await pay(db, first, 100_000);
  await addAward(db, maple, "grant", "STEM grant", "proposed", 50_000, "2026");
  await addAward(db, maple, "sponsorship", "Banner", "declined", 0, "2024");
  await outreach(db, maple, null, "Old Member", "2025-01-05", "contacted");
  await outreach(db, maple, sam, null, "2025-03-07", "replied");
  await outreach(db, maple, null, "Not This One", "2025-12-31", "planned");
  await addOrg(db, "=Cedar Fixture", "planned", "@SUM(A1)");
  rows = await db.tx(exportRows);
});

after(async () => {
  await close?.();
});

describe("sheet format", () => {
  it("defuses formulas reversibly", () => {
    for (const value of ["=1+1", "+1 302", "-5", "@x", "\tx", "\rx", "'=x", "''-x"]) {
      assert.equal(escapeCell(value), `'${value}`);
      assert.equal(unescapeCell(escapeCell(value)), value);
    }
    for (const value of ["", "plain", "'quoted'", "O'Neil", "a=b", "2025-01-01", "12.50"]) {
      assert.equal(escapeCell(value), value);
      assert.equal(unescapeCell(value), value);
    }
  });
});

describe("export", () => {
  it("lists each contact and each money record exactly once", () => {
    assert.equal(rows.length, 4); // three records for Maple (more than its two contacts), one for Cedar
    const maple = rows.filter((r) => r.name === "Maple Fixture");
    assert.deepEqual(maple.map((r) => r.contactName).filter(Boolean).sort(), ["Pat One", "Sam Two"]);
    assert.deepEqual(maple.map((r) => r.awardTitle), ["Season support", "STEM grant", "Banner"]);
    assert.deepEqual(maple.map((r) => r.pledged), ["1234.05", "500.00", ""]);
    assert.deepEqual(maple.map((r) => r.received), ["1000.29", "", ""]);
    // Latest outreach that is not merely planned, with its contact beside it.
    assertMatches(maple[0], {
      contactName: "Sam Two", contactedBy: "Test Ann", contactedOn: "2025-03-07", status: "sponsored",
      applyBy: "2026-02-01", reportDue: "2026-09-30",
    });
    assert.ok(maple.slice(1).every((r) => !r.status && !r.contactedBy && !r.contactedOn && !r.notes));
  });

  it("writes CSV that parses back to the same text", () => {
    const table = Papa.parse<string[]>(toCsv(rows).slice(1), { skipEmptyLines: "greedy" }).data;
    assert.deepEqual(table[0], labels);
    assert.deepEqual(table.slice(1).map((line) => line.map(unescapeCell)), rows.map((r) => keys.map((k) => r[k] ?? "")));
    for (const value of table.flat()) assert.doesNotMatch(value, /^[=+\-@\t\r]/);
  });

  it("writes xlsx with text and numbers only", async () => {
    const table = await readSheet(await toXlsx(rows));
    assert.deepEqual(table[0], labels);
    const column = (key: string) => table.slice(1).map((line) => line[keys.indexOf(key)]);
    assert.ok(column("name").includes("'=Cedar Fixture"));
    assert.ok(column("notes").includes("'@SUM(A1)"));
    assert.ok(column("contactPhone").includes("'+1 302 555 0100"));
    assert.ok(column("pledged").includes(1234.05) && column("pledged").includes(500));
    assert.ok(column("received").includes(1000.29));
    for (const value of table.flat()) assert.ok(value === null || ["string", "number"].includes(typeof value));
  });

  it("is admin only, audited, and offers an empty template", async () => {
    await assert.rejects(exportSpreadsheet(db, member, "csv", false), /admin/);
    const file = await exportSpreadsheet(db, admin, "csv", false);
    assert.match(file.filename, /^sponsorships-\d{4}-\d{2}-\d{2}\.csv$/);
    const template = await exportSpreadsheet(db, admin, "xlsx", true);
    assert.equal(template.filename, "sponsorship-template.xlsx");
    assert.deepEqual(await readSheet(template.body), [labels]);
    const log = await db.query("select user_id, detail from audit_log where action = 'export' order by id");
    assert.deepEqual(log, [
      { user_id: admin.id, detail: { format: "csv", template: false, rows: 4 } },
      { user_id: admin.id, detail: { format: "xlsx", template: true, rows: 0 } },
    ]);
  });
});
