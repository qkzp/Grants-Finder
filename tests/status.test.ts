import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addCalendarDays, diffCalendarDays, isValidIsoDate, todayInNewYork } from "../src/lib/grants/dates";
import { computeGrantStatus } from "../src/lib/grants/status";

const TODAY = "2026-11-29";
const status = (openDate: string | null, dueDate: string | null, frequency: "ANNUAL" | "ROLLING" | "QUARTERLY" = "ANNUAL") =>
  computeGrantStatus({ openDate, dueDate, frequency }, TODAY).status;

describe("todayInNewYork (America/New_York calendar date)", () => {
  it("is still the previous day late evening in New York even though UTC rolled over", () => {
    // 2026-11-30 04:59Z = 2026-11-29 23:59 EST
    assert.equal(todayInNewYork(new Date("2026-11-30T04:59:00Z")), "2026-11-29");
    assert.equal(todayInNewYork(new Date("2026-11-30T05:00:00Z")), "2026-11-30");
  });
  it("handles EDT (UTC-4) in summer", () => {
    assert.equal(todayInNewYork(new Date("2026-07-04T03:59:00Z")), "2026-07-03");
    assert.equal(todayInNewYork(new Date("2026-07-04T04:00:00Z")), "2026-07-04");
  });
  it("is DST-safe across the spring-forward boundary", () => {
    assert.equal(diffCalendarDays("2027-03-13", "2027-03-15"), 2);
    assert.equal(addCalendarDays("2026-12-31", 1), "2027-01-01");
  });
});

describe("isValidIsoDate", () => {
  it("accepts real dates and rejects impossible ones", () => {
    assert.equal(isValidIsoDate("2028-02-29"), true);
    assert.equal(isValidIsoDate("2027-02-29"), false);
    assert.equal(isValidIsoDate("2027-13-01"), false);
    assert.equal(isValidIsoDate("2027-1-01"), false);
  });
});

describe("computeGrantStatus", () => {
  it("Closing Soon covers 0–14 calendar days inclusive", () => {
    assert.equal(status(null, "2026-11-29"), "CLOSING_SOON"); // due today
    assert.equal(status("2026-09-01", "2026-12-13"), "CLOSING_SOON"); // 14 days
    assert.equal(status("2026-09-01", "2026-12-14"), "OPEN_NOW"); // 15 days
  });
  it("Closed once the due date has passed", () => {
    assert.equal(status("2026-09-01", "2026-11-28"), "CLOSED");
  });
  it("Opens Soon for a verified future open date", () => {
    assert.equal(status("2026-12-01", "2027-02-01"), "OPENS_SOON");
    assert.equal(status("2026-12-01", null), "OPENS_SOON");
  });
  it("Open Now for rolling applications without dates", () => {
    assert.equal(status(null, null, "ROLLING"), "OPEN_NOW");
  });
  it("Dates Unannounced when the next cycle has no published dates", () => {
    assert.equal(status(null, null, "ANNUAL"), "DATES_UNANNOUNCED");
  });
  it("reports daysUntilDue (negative when past)", () => {
    assert.equal(computeGrantStatus({ openDate: null, dueDate: "2026-12-02", frequency: "ANNUAL" }, TODAY).daysUntilDue, 3);
    assert.equal(computeGrantStatus({ openDate: null, dueDate: "2026-11-24", frequency: "ANNUAL" }, TODAY).daysUntilDue, -5);
    assert.equal(computeGrantStatus({ openDate: null, dueDate: null, frequency: "ROLLING" }, TODAY).daysUntilDue, null);
  });
});
