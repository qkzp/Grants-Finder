import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { matchesSearch } from "../src/lib/grants/match";
import { stateName } from "../src/lib/grants/labels";
import { computeStats, countdownDigits, countdownFill, formatCompactUsd, telemetryOf } from "../src/lib/grants/telemetry";
import type { GrantDTO } from "../src/lib/grants/types";

describe("telemetryOf", () => {
  it("maps status + days to telemetry levels", () => {
    assert.equal(telemetryOf({ status: "CLOSING_SOON", daysUntilDue: 0 }), "CRITICAL");
    assert.equal(telemetryOf({ status: "CLOSING_SOON", daysUntilDue: 10 }), "CRITICAL");
    assert.equal(telemetryOf({ status: "CLOSING_SOON", daysUntilDue: 11 }), "WARN");
    assert.equal(telemetryOf({ status: "OPEN_NOW", daysUntilDue: 30 }), "WARN");
    assert.equal(telemetryOf({ status: "OPEN_NOW", daysUntilDue: 31 }), "NOMINAL");
    assert.equal(telemetryOf({ status: "OPEN_NOW", daysUntilDue: null }), "NOMINAL");
    assert.equal(telemetryOf({ status: "OPENS_SOON", daysUntilDue: 5 }), "STANDBY");
    assert.equal(telemetryOf({ status: "DATES_UNANNOUNCED", daysUntilDue: null }), "STANDBY");
    assert.equal(telemetryOf({ status: "CLOSED", daysUntilDue: -3 }), "OFFLINE");
  });
  it("formats countdown digits and fill", () => {
    assert.equal(countdownDigits(5), "05");
    assert.equal(countdownDigits(null), "--");
    assert.equal(countdownDigits(-2), "00");
    assert.equal(countdownDigits(150), "99+");
    assert.equal(countdownFill(null), null);
    assert.equal(countdownFill(0), 1);
    assert.equal(countdownFill(60), 0);
  });
});

describe("computeStats / formatCompactUsd", () => {
  const g = (p: Partial<GrantDTO>) => ({ amountMin: null, amountMax: null, doNotPayRegistrationFirst: false, status: "OPEN_NOW", daysUntilDue: null, ...p }) as GrantDTO;
  it("sums max awards and counts fee-forfeit grants closing within 30 days", () => {
    const s = computeStats([
      g({ amountMax: 6000, doNotPayRegistrationFirst: true, daysUntilDue: 5, status: "CLOSING_SOON" }),
      g({ amountMin: 1000, amountMax: 15000, doNotPayRegistrationFirst: true, daysUntilDue: 45 }),
      g({ amountMin: 350, doNotPayRegistrationFirst: true, status: "CLOSED", daysUntilDue: -1 }),
      g({}),
    ]);
    assert.deepEqual(s, { listed: 4, combinedMax: 21350, forfeitClosingSoon: 1 });
  });
  it("compacts dollars", () => {
    assert.equal(formatCompactUsd(53400), "$53k");
    assert.equal(formatCompactUsd(950), "$950");
    assert.equal(formatCompactUsd(1_250_000), "$1.3M");
  });
});

describe("matchesSearch", () => {
  const grant = { title: "John Deere FIRST Grant", organization: "John Deere", description: "Upfront funding", eligiblePrograms: ["FTC" as const], eligibleStates: ["DE", "PA"] };
  it("matches every term across title, sponsor, programs and state names", () => {
    assert.ok(matchesSearch(grant, "deere ftc", stateName));
    assert.ok(matchesSearch(grant, "delaware", stateName));
    assert.ok(matchesSearch(grant, "", stateName));
    assert.ok(!matchesSearch(grant, "boeing", stateName));
  });
});
