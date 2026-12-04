import assert from "node:assert/strict";
import { test } from "node:test";
import { findHeaderRow, guessMapping, type ImportRow } from "@core/sponsors/import-parse";
import { planImport, type Existing } from "../src/sponsors/import-plan";
import { readText } from "../src/sponsors/import-read";
import { companyInput, type Award, type Company } from "../src/sponsors/schemas";

const NONE: Existing = { companies: [], awards: [] };

function plan(text: string, existing: Existing = NONE) {
  const { table } = readText(text);
  const header = findHeaderRow(table);
  const mapping = guessMapping(table[header], table.slice(header + 1));
  const body = table.slice(header + 1).filter((r) => r.some(Boolean));
  const rows: ImportRow[] = body.map((line) => Object.fromEntries(Object.entries(mapping).map(([k, i]) => [k, line[i] ?? ""])));
  return planImport(rows, rows.map((_, i) => header + i + 2), {}, existing);
}

const SHEET = [
  "Our sponsors 2026",
  "",
  "Company Name\tContact\tE-mail\tStatus\tDate contacted\tAmount pledged\tAmount received\tNotes",
  'Acme, Inc.\tJo Park\tjo@acme.com\tyes\t9/14/2026\t"$1,500"\t500\tmet at fair',
  "acme inc\tSam Roe\tsam@acme.com\t\t\t\t\t",
  "Bolt Bank\t\tnot an email\tmaybe later\tsoon\tlots\t\t",
  "\torphan\t\t\t\t\t\t",
].join("\n");

test("pasted cells become companies, history and money", () => {
  const { companies, problems } = plan(SHEET);
  assert.equal(companies.length, 2);
  const [acme, bolt] = companies;
  assert.equal(acme.fields.status, "sponsored");
  assert.equal(acme.fields.contactEmail, "jo@acme.com");
  assert.match(acme.fields.notes!, /met at fair\nOther contact: Sam Roe, sam@acme\.com/);
  assert.equal(acme.outreach[0].entry.occurredOn, "2026-09-14");
  assert.deepEqual([acme.awards[0].pledgedCents, acme.awards[0].receivedCents, acme.awards[0].stage], [150000, 50000, "committed"]);
  for (const kept of ["not an email", "maybe later", "soon", "lots"]) assert.ok(bolt.fields.notes!.includes(kept), kept);
  assert.ok(companyInput.safeParse(bolt.fields).success);
  assert.ok(problems.some((p) => p.message.startsWith("No company name")));
});

/** What the database would hold after saving a plan made against an empty list. */
function saved(): Existing {
  const { companies } = plan(SHEET);
  const stored = companies.map((c, i) => ({ ...c.fields, id: `c${i}`, claimedBy: "", claimedByName: "" }) as Company);
  const awards = companies.flatMap((c, i) => c.awards.map((a) => ({ ...a, companyId: `c${i}`, companyName: c.name, payments: [] }) as unknown as Award));
  return { companies: stored, awards };
}

test("importing the same file again changes nothing", () => {
  const again = plan(SHEET, saved());
  for (const c of again.companies) {
    assert.ok(c.existingId);
    assert.deepEqual(c.fields, {});
    assert.equal(c.awards.length, 0);
  }
});

test("existing values are kept and only blanks are filled", () => {
  const existing = saved();
  Object.assign(existing.companies[0], { status: "declined", contactName: "Lee", contactEmail: "lee@acme.com", website: "" });
  const [acme] = plan("Company,Website,Contact name,Phone,Status\nACME,acme.com,Jo Park,555-0100,contacted", existing).companies;
  assert.equal(acme.fields.website, "acme.com");
  assert.equal(acme.fields.status, undefined);
  assert.equal(acme.fields.contactName, undefined);
  assert.equal(acme.fields.contactPhone, undefined);
  assert.match(acme.fields.notes!, /Other contact: Jo Park, 555-0100/);
});

test("this app's own CSV downloads import back", () => {
  const companies = plan('"Company","Website","Contact","Email","Phone","Status","Follow up","Claimed by","Notes"\r\n"Acme","a.com","Jo","jo@a.com","1","Replied","2027-01-05","Kit","\'=x"');
  assert.deepEqual(companies.companies[0].fields, {
    name: "Acme", website: "a.com", contactName: "Jo", contactEmail: "jo@a.com", contactPhone: "1",
    notes: "=x", status: "replied", followUpOn: "2027-01-05",
  });
  const money = plan('"Company","Type","Program","Season","Stage","Pledged","Received"\n"Acme","Grant","STEM","2026","Committed","$1,000.00","$0.00"\n"Bolt","Sponsorship","","2026","Asked, waiting","$50.00","$0.00"');
  assert.deepEqual(money.companies.map((c) => [c.awards[0].kind, c.awards[0].stage, c.awards[0].pledgedCents]),
    [["grant", "committed", 100000], ["sponsorship", "proposed", 5000]]);
});
