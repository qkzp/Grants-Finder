import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sortGrants } from "../src/lib/grants/match";
import { DEFAULT_QUERY, parseGrantQuery, serializeGrantQuery } from "../src/lib/grants/query-params";
import type { GrantDTO } from "../src/lib/grants/types";

describe("URL search params", () => {
  it("round-trips a full query and omits defaults", () => {
    const { query, invalid } = parseGrantQuery(
      new URLSearchParams("program=ftc&stage=ROOKIE&org=PUBLIC_CHARTER_SCHOOL&location=de&funding=DIRECT_CASH&sort=amount&closed=1&payfirst=1&q=%20deere%20"),
    );
    assert.deepEqual(invalid, []);
    assert.deepEqual(query, {
      program: "FTC",
      stage: "ROOKIE",
      orgType: "PUBLIC_CHARTER_SCHOOL",
      location: "DE",
      funding: "DIRECT_CASH",
      sort: "amount",
      showClosed: true,
      payFirstOnly: true,
      search: "deere",
    });
    // closed=1 is the default (closed grants shown), so it is not written back.
    assert.equal(
      serializeGrantQuery(query).toString(),
      "program=FTC&stage=ROOKIE&org=PUBLIC_CHARTER_SCHOOL&location=DE&funding=DIRECT_CASH&sort=amount&payfirst=1&q=deere",
    );
    assert.equal(serializeGrantQuery({ sort: "due", showClosed: true, payFirstOnly: false }).toString(), "");
  });

  it("shows closed grants by default, and closed=0 hides them", () => {
    assert.equal(parseGrantQuery(new URLSearchParams("")).query.showClosed, true);
    assert.equal(parseGrantQuery(new URLSearchParams("closed=1")).query.showClosed, true);
    assert.equal(parseGrantQuery(new URLSearchParams("closed=0")).query.showClosed, false);
    assert.equal(parseGrantQuery(new URLSearchParams("closed=false")).query.showClosed, false);
  });

  it("writes closed=0 only when closed grants are hidden", () => {
    assert.equal(serializeGrantQuery({ sort: "due", showClosed: false, payFirstOnly: false }).toString(), "closed=0");
    assert.equal(serializeGrantQuery(DEFAULT_QUERY).toString(), "");
    const hidden = parseGrantQuery(new URLSearchParams("closed=0&sort=amount")).query;
    assert.equal(serializeGrantQuery(hidden).toString(), "sort=amount&closed=0");
  });

  it("accepts National Opportunities Only and D.C.", () => {
    assert.equal(parseGrantQuery(new URLSearchParams("location=NATIONAL")).query.location, "NATIONAL");
    assert.equal(parseGrantQuery(new URLSearchParams("location=dc")).query.location, "DC");
  });

  it("ignores and reports unknown values", () => {
    const { query, invalid } = parseGrantQuery(new URLSearchParams("program=BEST&location=ZZ&sort=random&closed=maybe"));
    assert.deepEqual(invalid.sort(), ["closed", "location", "program", "sort"]);
    assert.deepEqual(query, { sort: "due", showClosed: true, payFirstOnly: false });
  });

  it("reads Next.js-style record params", () => {
    assert.equal(parseGrantQuery({ program: ["FRC", "FTC"] }).query.program, "FRC");
  });
});

function grant(partial: Partial<GrantDTO> & Pick<GrantDTO, "id">): GrantDTO {
  return {
    title: partial.id,
    organization: "Org",
    description: "",
    sourceChannel: "EXTERNAL_SPONSOR",
    amountMin: null,
    amountMax: null,
    amountDisplay: "",
    openDate: null,
    dueDate: null,
    frequency: "ANNUAL",
    doNotPayRegistrationFirst: false,
    requiresNonprofit: false,
    rookieOnly: false,
    siblingTeamEligible: false,
    eligiblePrograms: ["FTC"],
    eligibleOrgTypes: ["PUBLIC_CHARTER_SCHOOL"],
    eligibleTeamStages: ["ROOKIE"],
    eligibleStates: ["NATIONAL"],
    fundingCategories: ["DIRECT_CASH"],
    qualifications: [],
    confirmationNeeded: [],
    allowedUses: [],
    applicationUrl: "https://example.org",
    sourceUrl: "https://example.org",
    lastVerifiedAt: null,
    createdAt: "2026-11-01T00:00:00.000Z",
    isCommunitySubmission: false,
    status: "OPEN_NOW",
    daysUntilDue: null,
    ...partial,
  };
}

describe("sortGrants", () => {
  const today = "2026-11-29";
  const grants = [
    grant({ id: "closed", dueDate: "2026-10-01", status: "CLOSED", amountMax: 99999 }),
    grant({ id: "unannounced", status: "DATES_UNANNOUNCED", amountMax: 5000 }),
    grant({ id: "rolling", frequency: "ROLLING", status: "OPEN_NOW" }),
    grant({ id: "due-later", openDate: "2026-11-01", dueDate: "2027-02-01", status: "OPEN_NOW", amountMax: 1500 }),
    grant({ id: "due-soon", openDate: "2026-10-15", dueDate: "2026-12-05", status: "CLOSING_SOON", amountMin: 350 }),
    grant({ id: "opens-soon", openDate: "2027-01-10", status: "OPENS_SOON", amountMax: 3000 }),
  ];

  it("Closest Due Date: dated deadlines first, then rolling, opens soon, unannounced; closed last", () => {
    assert.deepEqual(
      sortGrants(grants, "due", today).map((g) => g.id),
      ["due-soon", "due-later", "rolling", "opens-soon", "unannounced", "closed"],
    );
  });

  it("Highest Amount: largest dollar value first, non-dollar awards after; closed last", () => {
    assert.deepEqual(
      sortGrants(grants, "amount", today).map((g) => g.id),
      ["unannounced", "opens-soon", "due-later", "due-soon", "rolling", "closed"],
    );
  });

  it("Recently Opened: newest past open date first", () => {
    assert.deepEqual(
      sortGrants(grants, "recent", today).map((g) => g.id).slice(0, 2),
      ["due-later", "due-soon"],
    );
  });
});
