// Regressions found reviewing import and export together. All names are made-up fixtures.
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { after, before, describe, it } from "node:test";

// A small stand-in for the matchers these tests used, so they run on node:test.
function expect(actual: unknown, message?: string) {
  const make = (negate: boolean) => {
    const check = (pass: boolean, what: string) =>
      assert.ok(pass !== negate, `${message ? message + ": " : ""}${negate ? "not " : ""}${what}`);
    return {
      toEqual: (e: unknown) => check(isDeepStrictEqual(actual, e), `equal ${JSON.stringify(e)}, got ${JSON.stringify(actual)}`),
      toBe: (e: unknown) => check(Object.is(actual, e), `be ${String(e)}, got ${String(actual)}`),
      toBeNull: () => check(actual === null, "be null"),
      toContain: (x: unknown) => check((actual as { includes(v: unknown): boolean }).includes(x), `contain ${String(x)}`),
      toContainEqual: (x: unknown) => check((actual as unknown[]).some((v: unknown) => isDeepStrictEqual(v, x)), `contain ${JSON.stringify(x)}`),
      toMatchObject: (o: object) => check(Object.entries(o).every(([k, v]) => isDeepStrictEqual((actual as Record<string, unknown> | null | undefined)?.[k], v)), `match ${JSON.stringify(o)}`),
      toHaveProperty: (k: string) => check(actual != null && typeof actual === "object" && k in actual, `have property ${k}`),
      toBeLessThanOrEqual: (n: number) => check((actual as number) <= n, `be <= ${n}`),
    };
  };
  return Object.assign(make(false), { not: make(true) });
}
import type { Actor } from "../src/lib/sponsors/actor";
import type { Db } from "../src/lib/sponsors/db";
import { NOTES_MAX, parseDate } from "../src/lib/sponsors/import-parse";
import { commitImport, previewImport } from "../src/lib/sponsors/importer";
import { cellText, decodeText } from "../src/lib/sponsors/sheet-format";
import { freshDb } from "./sponsors/helpers";

const admin: Actor = { id: "u-admin", name: "Test Admin", email: "admin@test.example", role: "admin" };
let db: Db;
let close: () => Promise<void> = async () => {};
// freshDb truncates the tracker tables (the tests assume empty ones) and seeds the admin user.
before(async () => {
  ({ db, close } = await freshDb([admin]));
});
after(async () => {
  await close();
});
const org = async (name: string) => (await db.query<{ notes: string; status: string; [column: string]: unknown }>("select * from organizations where name = $1", [name]))[0];

describe("import never corrupts quietly", () => {
  it("keeps amounts that could be misread out of the money columns", async () => {
    const rows = [{ name: "Amt One", pledged: "12,50" }, { name: "Amt Two", pledged: "100 200" }, { name: "Amt Three", pledged: "$1,250.50" }];
    const preview = await previewImport(db, admin, rows, {});
    expect(preview.problems.map((p) => p.line)).toEqual([2, 3]);
    await commitImport(db, admin, rows, {}, {});
    const cents = await db.query("select o.name, a.pledged_cents::int as c from awards a join organizations o on o.id = a.organization_id");
    expect(cents).toEqual([{ name: "Amt Three", c: 125050 }]);
    expect((await org("Amt One")).notes).toContain("12,50");
  });

  it("does not take part of an address or drop a second one", async () => {
    await commitImport(db, admin, [
      { name: "Mail One", contactName: "A", contactEmail: "jöhn@mail1.example" },
      { name: "Mail Two", contactName: "B", contactEmail: "x@mail2.example; y@mail2.example" },
    ], {}, {});
    expect(await db.query("select email from contacts where name = 'A'")).toEqual([{ email: null }]);
    expect(await db.query("select email from contacts where name = 'B'")).toEqual([{ email: "x@mail2.example" }]);
    expect((await org("Mail Two")).notes).toContain("y@mail2.example");
  });

  it("keeps a phone number that has no contact to belong to", async () => {
    await commitImport(db, admin, [{ name: "Phone Only", contactPhone: "302-555-0100" }], {}, {});
    expect((await org("Phone Only")).notes).toContain("302-555-0100");
  });

  it("treats a contact date with no status as contacted, but an assignment as not", async () => {
    await commitImport(db, admin, [
      { name: "Dated Co", contactedOn: "9/1/2026" },
      { name: "Assigned Co", status: "To contact", contactedBy: "Some Member" },
    ], {}, {});
    expect((await org("Dated Co")).status).toBe("contacted");
    expect((await org("Assigned Co")).status).toBe("planned");
    expect(await db.query("select 1 from outreach o join organizations g on g.id = o.organization_id where g.name = 'Assigned Co'")).toEqual([]);
  });

  it("shortens values the edit forms would refuse, keeping the full text", async () => {
    await commitImport(db, admin, [{ name: "Long Co", season: "s".repeat(90), awardTitle: "t".repeat(300), pledged: "5" }], {}, {});
    expect(await db.query("select length(season)::int as s, length(title)::int as t from awards")).toContainEqual({ s: 40, t: 200 });
    expect((await org("Long Co")).notes).toContain("s".repeat(90));
  });

  it("does not drop a note that only appears inside another", async () => {
    await commitImport(db, admin, [{ name: "Note Co", notes: "Not interested this year" }, { name: "Note Co", notes: "interested" }], {}, {});
    expect((await org("Note Co")).notes).toBe("Not interested this year\ninterested");
  });

  it("reports rows by the file's own numbers", async () => {
    const preview = await previewImport(db, admin, [{ name: "Row Co", pledged: "1,5" }], {}, [9]);
    expect(preview.problems[0].line).toBe(9);
    expect(preview.groups[0].key).toBe("9");
  });
});

describe("company notes stay editable", () => {
  it("never grows past the limit the edit form accepts", async () => {
    const rows = Array.from({ length: 4 }, () => ({ name: "Big Notes Co", notes: "" }));
    rows.forEach((r, i) => (r.notes = String(i).repeat(9_000)));
    const result = await commitImport(db, admin, rows, {}, {});
    expect((await org("Big Notes Co")).notes.length).toBeLessThanOrEqual(NOTES_MAX);
    expect(result.notesLeftOut).toBe(2);
    expect(await commitImport(db, admin, rows, {}, {})).toMatchObject({ notesLeftOut: 2 });
    expect((await org("Big Notes Co")).notes.length).toBeLessThanOrEqual(NOTES_MAX);
  });
});

describe("reading files", () => {
  it("reads dates strictly and numbers as Excel shows them", () => {
    expect(parseDate("2026-01-123")).toBeNull();
    expect(parseDate("2026-03-07T10:00:00Z")).toBe("2026-03-07");
    expect(parseDate("3/7/99")).toBe("1999-03-07");
    expect(cellText(0.1 + 0.2)).toBe("0.3");
    expect(cellText(1234.05)).toBe("1234.05");
    expect(cellText("'=x")).toBe("=x");
    expect(cellText(new Date("2026-03-07T00:00:00Z"))).toBe("2026-03-07");
  });
  it("decodes UTF-8, UTF-16 and Windows text instead of garbling accents", () => {
    const buf = (b: number[]) => new Uint8Array(b).buffer as ArrayBuffer;
    expect(decodeText(buf([0x43, 0x61, 0x66, 0xc3, 0xa9]))).toBe("Café");
    expect(decodeText(buf([0x43, 0x61, 0x66, 0xe9]))).toBe("Café");
    expect(decodeText(buf([0xff, 0xfe, 0x43, 0x00, 0xe9, 0x00]))).toBe("Cé");
  });
});
