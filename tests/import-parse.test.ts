// All names below are made-up test fixtures.
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { describe, it } from "node:test";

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
import { FIELDS, findHeaderRow, guessKind, guessMapping, guessStage, guessStatus, parseDate } from "../src/lib/sponsors/import-parse";
import { KIND_LABEL, KINDS, STAGE_LABEL, STAGES, STATUS_LABEL, STATUSES } from "../src/lib/sponsors/labels";

const labels = FIELDS.map((f) => f.label);
const keys = FIELDS.map((f) => f.key);

describe("guessMapping headers", () => {
  it("round-trips every label, alone and together, with or without values", () => {
    for (const f of FIELDS) expect(guessMapping([f.label]), f.label).toEqual({ [f.key]: 0 });
    const own = Object.fromEntries(keys.map((k, i) => [k, i]));
    expect(guessMapping(labels)).toEqual(own);
    expect(guessMapping([...labels].reverse())).toEqual(Object.fromEntries([...keys].reverse().map((k, i) => [k, i])));
    expect(guessMapping(labels, [labels.map(() => "yes"), labels.map(() => "yes")])).toEqual(own);
  });

  const cases: [string, string[]][] = [
    ["name", ["Organisation", "ORG NAME", "Sponsor", "Company / Organization", "Compnay Name", "business_name", "Funder"]],
    ["website", ["Web Site", "URL", "company website", "Webiste"]],
    ["contactName", ["POC", "Point of Contact", "Contact Person", "Primary Contact"]],
    ["contactEmail", ["E-Mail", "email_address", "ContactEmail", "Emial", "POC Email"]],
    ["contactPhone", ["Phone #", "Tel.", "Ph. No.", "Mobile Number"]],
    ["contactTitle", ["Job Title", "Role", "Position"]],
    ["status", ["Outreach Status", "STAGE", "Staus"]],
    ["contactedBy", ["Who contacted?", "Assigned To", "Team Member", "Emailed by", "Owner"]],
    ["contactedOn", ["Dt Contacted", "Last Contact Date", "Date Emailed", "Date"]],
    ["followUpOn", ["F/U Date", "Followup", "Next Follow-Up"]],
    ["pledged", ["Amt Pledged", "Pledge ($)", "Amount Committed (USD)"]],
    ["received", ["Amt Recd", "Amount Recieved", "Total Raised"]],
    ["season", ["Yr", "School Year", "FY"]],
    ["notes", ["Comments", "Misc. Notes", "Remarks"]],
    ["awardKind", ["Funding Type", "Grant or Sponsorship"]],
    ["awardTitle", ["Grant Name", "Program"]],
    ["awardStage", ["Grant Status", "Application Status"]],
    ["applyBy", ["Deadline", "Application Due Date"]],
    ["reportDue", ["Final Report Due", "Reporting Deadline"]],
  ];
  for (const [key, headers] of cases) it(`recognizes ${key}`, () => {
    for (const h of headers) expect(guessMapping([h]), h).toEqual({ [key]: 0 });
  });

  it("keeps mapping a typical sheet", () => {
    expect(guessMapping(["Company", "Contact Name", "Email", "Contacted By", "Date Contacted"])).toEqual({
      name: 0, contactName: 1, contactEmail: 2, contactedBy: 3, contactedOn: 4,
    });
  });

  it("lets the specific column win", () => {
    expect(guessMapping(["Name", "Company"])).toEqual({ name: 1 });
    expect(guessMapping(["Date", "Date Contacted"])).toEqual({ contactedOn: 1 });
    expect(guessMapping(["Secondary Email", "Email"])).toEqual({ contactEmail: 1 });
  });

  it("leaves unclear headers alone", () => {
    const unclear = ["Amount", "Amount Requested", "Contract", "State", "Order", "Grand Total", "Due Date", "Date Received",
      "Phone Call Date", "Email Sent?", "Mailing Address", "Committee", "Tier", "Link", "Fax", "First Name", ""];
    for (const h of unclear) expect(guessMapping([h]), h).toEqual({});
  });
});

describe("guessMapping values", () => {
  const map = (headers: string[], ...cols: string[][]) =>
    guessMapping(headers, cols[0].map((_, r) => cols.map((c) => c[r])));

  it("fills unclear columns from their contents", () => {
    expect(map(["Company", "Reach them at", "", "Where things stand", "Bucket"],
      ["Fern Co", "Moss Labs"], ["a@fern.example.com", "b@moss.example.com"], ["www.fern.example.com", "https://moss.example.com"],
      ["Emailed", "Declined"], ["Grant", "Sponsorship"],
    )).toEqual({ name: 0, contactEmail: 1, website: 2, status: 3, awardKind: 4 });
  });

  it("does not guess when two columns fit, or from members, money, dates or yes/no", () => {
    const emails = ["a@x.example.com", "b@y.example.com"];
    expect(map(["One", "Two"], emails, emails)).toEqual({});
    expect(map(["Student", "Fax"], emails, ["302-555-0101", "302-555-0102"])).not.toHaveProperty("contactEmail");
    expect(map(["Stuff", "When", "Receipt?"], ["$50", "$75"], ["1/2/2026", "1/3/2026"], ["yes", "no"])).toEqual({});
  });

  it("settles ambiguous headers", () => {
    const dates = ["9/1/2026", "9/2/2026"];
    expect(map(["Contact"], ["a@x.example.com", "b@y.example.com"])).toEqual({ contactEmail: 0 });
    expect(map(["Contact"], ["Ida Test", "Max Test"])).toEqual({ contactName: 0 });
    expect(map(["Contacted"], dates)).toEqual({ contactedOn: 0 });
    expect(map(["Contacted"], ["yes", "no"])).toEqual({});
    expect(map(["Type"], ["Grant", "Sponsorship"])).toEqual({ awardKind: 0 });
    expect(map(["Type"], ["Bakery", "Bank"])).toEqual({});
    expect(map(["Stage"], ["Proposed", "Committed"])).toEqual({ awardStage: 0 });
    expect(map(["Stage"], ["Emailed", "Replied"])).toEqual({ status: 0 });
    expect(map(["Sponsor", "Company"], ["yes", "no"], ["Fern Co", "Moss Labs"])).toEqual({ name: 1 });
    expect(map(["Contacted By"], ["Email", "Phone"])).toEqual({});
  });
});

describe("findHeaderRow", () => {
  it("skips titles and blank rows", () => {
    expect(findHeaderRow([["Robotics Sponsors 2026"], [], ["", ""], ["Company", "Email", "Status"], ["Fern Co", "a@x.example.com", "Sent"]])).toBe(3);
    expect(findHeaderRow([["Company", "Email"], ["Fern Co", "a@x.example.com"]])).toBe(0);
    expect(findHeaderRow([["Our list"], ["Thing", "Other thing", "More"], ["a", "b", "c"]])).toBe(1);
    expect(findHeaderRow([["My list"], ["Company"], ["Fern Co"]])).toBe(1);
    expect(findHeaderRow([])).toBe(0);
  });
});

describe("values", () => {
  it("reads status, kind and stage words, including the app's own labels", () => {
    for (const s of STATUSES) expect(guessStatus(STATUS_LABEL[s])).toBe(s);
    for (const k of KINDS) expect(guessKind(KIND_LABEL[k])).toBe(k);
    for (const s of STAGES) expect(guessStage(STAGE_LABEL[s])).toBe(s);
    expect(guessStatus("")).toBe("planned");
    expect(guessStatus("Left voicemail.")).toBe("contacted");
    expect(guessStatus("Turned us down")).toBe("declined");
    expect(guessStatus("Check received!")).toBe("sponsored");
    for (const v of ["maybe later", "Sponsored?", "?", "-"]) expect(guessStatus(v), v).toBeNull();
    expect(guessStage("Under review")).toBe("proposed");
    expect(guessStage("")).toBeNull();
    expect(guessKind("grant or sponsorship")).toBeNull();
  });

  it("reads only unambiguous dates", () => {
    for (const v of ["2026-03-07", "2026/3/7", "3/7/26", "3/7/2026 14:30", "March 7, 2026", "Mar. 7th 2026", "7 March 2026",
      "7-Mar-26", "Saturday, March 7, 2026"]) expect(parseDate(v), v).toBe("2026-03-07");
    expect(parseDate("25.03.2026")).toBe("2026-03-25");
    expect(parseDate("03-25-2026")).toBe("2026-03-25");
    for (const v of ["03-07-2026", "7.3.2026", "13/01/2026", "March 7", "March 2026", "Marc 7, 2026", "Feb 30, 2026", "46088", "last spring"]) {
      expect(parseDate(v), v).toBeNull();
    }
  });
});
