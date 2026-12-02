/**
 * Deadline "telemetry" presentation helpers for the engineering-datasheet UI. Client-safe.
 * Status semantics (CLOSING_SOON = 0–14 days, etc.) still come from status.ts; telemetry levels
 * only drive the countdown strip, dot color and the urgency pulse.
 */
import type { GrantDTO, GrantStatus } from "./types";

/** ≤ 10 days left: red dot with a slow, restrained pulse. */
export const CRITICAL_DAYS = 10;
/** ≤ 30 days left: amber. */
export const WARN_DAYS = 30;

export const TELEMETRY_LEVELS = ["CRITICAL", "WARN", "NOMINAL", "STANDBY", "OFFLINE"] as const;
export type TelemetryLevel = (typeof TELEMETRY_LEVELS)[number];

export const TELEMETRY_LABELS: Record<TelemetryLevel, string> = {
  CRITICAL: "Critical",
  WARN: "Warn",
  NOMINAL: "Nominal",
  STANDBY: "Standby",
  OFFLINE: "Offline",
};

/** Right-hand column of the telemetry key legend. */
export const TELEMETRY_RANGES: Record<TelemetryLevel, string> = {
  CRITICAL: `≤ ${CRITICAL_DAYS} days`,
  WARN: `≤ ${WARN_DAYS} days`,
  NOMINAL: "open",
  STANDBY: "not open yet",
  OFFLINE: "closed",
};

export function telemetryOf(grant: Pick<GrantDTO, "status" | "daysUntilDue">): TelemetryLevel {
  const status: GrantStatus = grant.status;
  if (status === "CLOSED") return "OFFLINE";
  if (status === "OPENS_SOON" || status === "DATES_UNANNOUNCED") return "STANDBY";
  const days = grant.daysUntilDue;
  if (days !== null && days <= CRITICAL_DAYS) return "CRITICAL";
  if (days !== null && days <= WARN_DAYS) return "WARN";
  return "NOMINAL";
}

/** Two-digit countdown ("05") for the T-MINUS strip; "--" without a dated deadline; "00" when closed. */
export function countdownDigits(daysUntilDue: number | null): string {
  if (daysUntilDue === null) return "--";
  if (daysUntilDue < 0) return "00";
  return daysUntilDue > 99 ? "99+" : String(daysUntilDue).padStart(2, "0");
}

/**
 * Fill ratio (0–1) for the countdown tick bar: full when the deadline is imminent, empty at ≥ 60 days.
 * Null when there is no dated deadline.
 */
export function countdownFill(daysUntilDue: number | null, horizonDays = 60): number | null {
  if (daysUntilDue === null) return null;
  if (daysUntilDue <= 0) return 1;
  return Math.max(0, Math.min(1, 1 - daysUntilDue / horizonDays));
}

export interface DirectoryStats {
  /** Grants in the current result set. */
  listed: number;
  /** Sum of each listed grant's maximum dollar award (amountMax ?? amountMin), ignoring non-dollar awards. */
  combinedMax: number;
  /** Listed grants that are forfeited if registration is paid first AND close within 30 days. */
  forfeitClosingSoon: number;
}

export function computeStats(grants: GrantDTO[]): DirectoryStats {
  let combinedMax = 0;
  let forfeitClosingSoon = 0;
  for (const g of grants) {
    combinedMax += g.amountMax ?? g.amountMin ?? 0;
    if (
      g.doNotPayRegistrationFirst &&
      g.status !== "CLOSED" &&
      g.daysUntilDue !== null &&
      g.daysUntilDue >= 0 &&
      g.daysUntilDue <= WARN_DAYS
    ) {
      forfeitClosingSoon += 1;
    }
  }
  return { listed: grants.length, combinedMax, forfeitClosingSoon };
}

/** $53,400 → "$53k", $950 → "$950", $1.2M → "$1.2M". */
export function formatCompactUsd(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1).replace(/\.0$/, "")}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${value}`;
}
