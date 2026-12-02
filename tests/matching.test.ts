/**
 * FIRST matching acceptance tests against the real curated seed data.
 * Primary test case: a Delaware public charter school with two FTC teams — a first-year (sibling) rookie
 * team and a veteran team.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { seedGrants } from "../prisma/seed-data";
import { normalizeEligibility } from "../src/lib/grants/eligibility";
import { matchesProfile, type MatchableGrant } from "../src/lib/grants/match";
import type { SeedGrant, TeamProfile } from "../src/lib/grants/types";

/** Mirror what the seed writes to the database (derived flags + normalized org types). */
function asStored(g: SeedGrant) {
  return { ...g, ...normalizeEligibility(g) };
}
const grants = seedGrants.map(asStored);
const keysFor = (profile: TeamProfile, pool: Array<MatchableGrant & { seedKey: string }> = grants) =>
  pool.filter((g) => matchesProfile(g, profile)).map((g) => g.seedKey).sort();

const DE_CHARTER_FTC: TeamProfile = {
  program: "FTC",
  orgType: "PUBLIC_CHARTER_SCHOOL",
  location: "DE",
};

describe("Delaware public charter FTC — Rookie (sibling) team", () => {
  const profile: TeamProfile = { ...DE_CHARTER_FTC, stage: "ROOKIE" };
  const matched = keysFor(profile);

  it("surfaces the FTC Sibling Grant (Delaware is an eligible state)", () => {
    assert.ok(matched.includes("ftc-sibling-grant"));
  });

  it("surfaces national FTC grants and external sponsors that accept rookies", () => {
    for (const key of [
      "john-deere-first-grant",
      "boeing-team-grant",
      "bae-systems-first-team-grant",
      "dow-first-grant",
      "ftc-hardship-grant",
      "rev-robotics-team-sponsorship",
      "onshape-ptc-first-program",
    ]) {
      assert.ok(matched.includes(key), `expected ${key} to match`);
    }
  });

  it("excludes FRC-only grants", () => {
    for (const key of ["nasa-frc-sponsorship-grant", "boston-scientific-frc-grant", "digital-citizen-fund-rookie-team-grant"]) {
      assert.ok(!matched.includes(key), `${key} is FRC-only`);
    }
  });

  it("excludes other-state-only grants", () => {
    for (const key of ["michigan-mde-99h-robotics-grant", "toyota-first-team-grant-michigan", "arconic-foundation-grant"]) {
      assert.ok(!matched.includes(key), `${key} does not cover Delaware`);
    }
  });

  it("excludes Gene Haas for rookies (2026–2027 cycle does not award new applicants/rookies)", () => {
    assert.ok(!matched.includes("gene-haas-foundation-first-grant"));
  });

  it("every match is FTC, charter-eligible, and nationwide or Delaware", () => {
    for (const g of grants.filter((g) => matched.includes(g.seedKey))) {
      assert.ok(g.eligiblePrograms.includes("FTC"), g.seedKey);
      assert.ok(g.eligibleOrgTypes.includes("PUBLIC_CHARTER_SCHOOL"), g.seedKey);
      assert.ok(!g.requiresNonprofit, g.seedKey);
      assert.ok(g.eligibleStates.includes("NATIONAL") || g.eligibleStates.includes("DE"), g.seedKey);
    }
  });

  it("sibling-only grants tell rookies to verify the existing-team requirement", () => {
    const sibling = grants.find((g) => g.seedKey === "ftc-sibling-grant")!;
    assert.deepEqual(sibling.eligibleTeamStages, ["SIBLING"]);
    assert.equal(sibling.siblingTeamEligible, true);
    assert.equal(sibling.rookieOnly, true);
    assert.equal(sibling.doNotPayRegistrationFirst, true);
    assert.ok(sibling.confirmationNeeded.some((c) => /already have an active FRC or FTC team/i.test(c)));
  });
});

describe("Delaware public charter FTC — Veteran team", () => {
  const rookie = keysFor({ ...DE_CHARTER_FTC, stage: "ROOKIE" });
  const veteran = keysFor({ ...DE_CHARTER_FTC, stage: "VETERAN" });

  it("removes rookie/sibling-only grants", () => {
    assert.ok(!veteran.includes("ftc-sibling-grant"));
    for (const g of grants.filter((g) => veteran.includes(g.seedKey))) {
      assert.equal(g.rookieOnly, false, `${g.seedKey} is first-year only`);
      assert.ok(g.eligibleTeamStages.includes("VETERAN"), g.seedKey);
    }
  });

  it("adds veteran-eligible grants such as Gene Haas", () => {
    assert.ok(veteran.includes("gene-haas-foundation-first-grant"));
  });

  it("keeps all-stage national grants", () => {
    for (const key of ["boeing-team-grant", "onshape-ptc-first-program", "rev-robotics-team-sponsorship"]) {
      assert.ok(rookie.includes(key) && veteran.includes(key), key);
    }
  });
});

describe("Explicit Sibling Team stage", () => {
  it("matches sibling grants but not rookie-only grants that exclude sibling teams", () => {
    const pool = [
      ...grants,
      { ...asStored(seedGrants[0]), seedKey: "synthetic-rookie-only", eligibleTeamStages: ["ROOKIE" as const], eligibleStates: ["NATIONAL"] },
    ];
    const matched = keysFor({ ...DE_CHARTER_FTC, stage: "SIBLING" }, pool);
    assert.ok(matched.includes("ftc-sibling-grant"));
    assert.ok(!matched.includes("synthetic-rookie-only"));
  });
});

describe("501(c)(3)-only grants", () => {
  const nonprofitOnly = {
    ...seedGrants[0],
    seedKey: "synthetic-501c3-only",
    requiresNonprofit: true,
    eligibleTeamStages: ["ROOKIE", "SECOND_YEAR", "VETERAN", "SIBLING"] as SeedGrant["eligibleTeamStages"],
    eligibleStates: ["NATIONAL"],
  };
  const stored = asStored(nonprofitOnly);

  it("normalizes requiresNonprofit to a NONPROFIT_501C3-only org list", () => {
    assert.deepEqual(stored.eligibleOrgTypes, ["NONPROFIT_501C3"]);
  });

  it("is excluded for a public charter school and included for a 501(c)(3)", () => {
    assert.equal(matchesProfile(stored, { ...DE_CHARTER_FTC, stage: "ROOKIE" }), false);
    assert.equal(matchesProfile(stored, { ...DE_CHARTER_FTC, stage: "ROOKIE", orgType: "NONPROFIT_501C3" }), true);
  });
});

describe("Location filter", () => {
  it("National Opportunities Only excludes state-restricted grants", () => {
    const national = keysFor({ location: "NATIONAL" });
    for (const g of grants) {
      assert.equal(national.includes(g.seedKey), g.eligibleStates.includes("NATIONAL"), g.seedKey);
    }
  });

  it("a Michigan FRC rookie sees Michigan-only grants plus national FRC grants", () => {
    const matched = keysFor({ program: "FRC", stage: "ROOKIE", location: "MI" });
    assert.ok(matched.includes("toyota-first-team-grant-michigan"));
    assert.ok(matched.includes("nasa-frc-sponsorship-grant"));
    assert.ok(!matched.includes("ftc-sibling-grant"));
  });
});

describe("Funding type filter", () => {
  it("Software / CAD returns only grants offering software", () => {
    const matched = keysFor({ funding: "SOFTWARE_CAD" });
    assert.ok(matched.length > 0);
    for (const g of grants.filter((g) => matched.includes(g.seedKey))) {
      assert.ok(g.fundingCategories.includes("SOFTWARE_CAD"), g.seedKey);
    }
  });
});

describe("No filters", () => {
  it("returns every curated grant", () => {
    assert.equal(keysFor({}).length, seedGrants.length);
  });
});
