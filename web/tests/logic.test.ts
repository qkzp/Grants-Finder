import assert from "node:assert/strict";
import { test } from "node:test";
import { seedGrants } from "../../prisma/seed-data";
import { fromSubmission, parseSubmission, toGrant } from "../src/grants/data";
import { awardInput, companyInput, csvCell, nameKey, parseDollars } from "../src/sponsors/schemas";

test("every curated grant converts to a displayable record", () => {
  const grants = seedGrants.map((g) => toGrant(g.seedKey, g, "2026-12-03", g.lastVerifiedAt, false));
  assert.equal(grants.length, seedGrants.length);
  assert.ok(grants.every((g) => g.status && g.eligibleOrgTypes.length > 0));
});

test("submissions with unsafe links or missing fields are rejected", () => {
  const good = {
    title: "Local STEM grant", organization: "Town Bank", description: "Money for youth robotics teams in town.",
    sourceChannel: "EXTERNAL_SPONSOR", amountDisplay: "Varies", frequency: "ANNUAL",
    eligiblePrograms: ["FTC"], eligibleOrgTypes: ["PRIVATE_SCHOOL"], eligibleTeamStages: ["ROOKIE"],
    eligibleStates: ["DE"], fundingCategories: ["DIRECT_CASH"], applicationUrl: "https://example.com/apply",
  };
  const parsed = parseSubmission(good);
  assert.ok(parsed);
  assert.equal(fromSubmission("x", parsed, "2026-12-03").sourceUrl, "https://example.com/apply");
  assert.equal(parseSubmission({ ...good, applicationUrl: "javascript:alert(1)" }), null);
  assert.equal(parseSubmission({ ...good, eligiblePrograms: [] }), null);
  assert.equal(parseSubmission(null), null);
});

test("dollar amounts become whole cents", () => {
  assert.equal(parseDollars("$1,250.50"), 125050);
  assert.equal(parseDollars("0.1"), 10);
  for (const bad of ["", "-5", "1.234", "12abc", "1e9"]) assert.equal(parseDollars(bad), null);
});

test("company and award inputs are validated", () => {
  const company = { name: " Acme ", website: "", contactName: "", contactEmail: "", contactPhone: "", notes: "", status: "planned", followUpOn: "" };
  assert.equal(companyInput.parse(company).name, "Acme");
  assert.equal(companyInput.safeParse({ ...company, name: "  " }).success, false);
  assert.equal(companyInput.safeParse({ ...company, followUpOn: "2026-13-40" }).success, false);
  assert.equal(awardInput.safeParse({ companyId: "a", companyName: "A", kind: "grant", title: "", season: "", stage: "proposed", pledgedCents: 1.5, inKind: "", applyBy: "", reportDue: "", notes: "" }).success, false);
});

test("duplicate names and CSV formulas are caught", () => {
  assert.equal(nameKey("Acme, Inc."), nameKey("acme inc"));
  assert.equal(csvCell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
  assert.equal(csvCell("Acme"), '"Acme"');
});
