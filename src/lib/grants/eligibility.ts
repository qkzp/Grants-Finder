/**
 * Derived eligibility flags. rookieOnly / siblingTeamEligible / requiresNonprofit are stored on the
 * Grant row for display and querying, but they are always derived from the eligibility arrays here so
 * seeded grants and community submissions can never contradict themselves. Client-safe.
 */
import type { OrgType, TeamStage } from "./types";

export interface EligibilityInput {
  eligibleTeamStages: TeamStage[];
  eligibleOrgTypes: OrgType[];
  requiresNonprofit: boolean;
}

export interface NormalizedEligibility {
  eligibleTeamStages: TeamStage[];
  eligibleOrgTypes: OrgType[];
  requiresNonprofit: boolean;
  /** Only first-year teams qualify (brand-new rookies and/or new sibling teams). */
  rookieOnly: boolean;
  /** A new additional team from an organization that already has a team qualifies. */
  siblingTeamEligible: boolean;
}

const FIRST_YEAR_STAGES: ReadonlySet<TeamStage> = new Set(["ROOKIE", "SIBLING"]);

function unique<T>(values: T[]): T[] {
  return Array.from(new Set(values));
}

export function normalizeEligibility(input: EligibilityInput): NormalizedEligibility {
  const eligibleTeamStages = unique(input.eligibleTeamStages);
  let eligibleOrgTypes = unique(input.eligibleOrgTypes);

  // A strict 501(c)(3) requirement means schools/community teams cannot apply directly.
  const nonprofitOnly =
    eligibleOrgTypes.length === 1 && eligibleOrgTypes[0] === "NONPROFIT_501C3";
  const requiresNonprofit = input.requiresNonprofit || nonprofitOnly;
  if (requiresNonprofit) eligibleOrgTypes = ["NONPROFIT_501C3"];

  return {
    eligibleTeamStages,
    eligibleOrgTypes,
    requiresNonprofit,
    rookieOnly:
      eligibleTeamStages.length > 0 && eligibleTeamStages.every((s) => FIRST_YEAR_STAGES.has(s)),
    siblingTeamEligible: eligibleTeamStages.includes("SIBLING"),
  };
}
