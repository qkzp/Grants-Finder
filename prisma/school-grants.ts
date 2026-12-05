/**
 * Narrows the curated grants to what MOT Charter High School (grades 9–12, public charter,
 * Middletown, Delaware) can use with FTC and VEX teams. The seed and the website both use this.
 */
import type { SeedGrant } from "../src/lib/grants/types";

// Same program listed twice under different seedKeys.
const DUPLICATES = new Set([
  "pitsco-quarterly-team-grant",
  "exelon-foundation-community-grants-stem",
  "exelon-community-grants-stem-workforce",
]);

/** A general funder (not tied to FIRST) may take VEX teams; it is flagged to be confirmed. */
function withVex(g: SeedGrant): SeedGrant {
  const general =
    g.sourceChannel === "EXTERNAL_SPONSOR" &&
    g.eligiblePrograms.length === 4 &&
    !/\b(FIRST|FTC|FRC|FLL)\b/.test([g.title, g.organization, g.description, ...g.qualifications].join(" "));
  const programs = g.eligiblePrograms.filter((p) => p === "FTC" || p === "VEX");
  if (!general) return { ...g, eligiblePrograms: programs };
  return {
    ...g,
    eligiblePrograms: [...programs, "VEX"],
    confirmationNeeded: [...g.confirmationNeeded, "Confirm with the funder that VEX teams are eligible"],
  };
}

export function schoolGrants(all: readonly SeedGrant[]): SeedGrant[] {
  return all
    .filter(
      (g) =>
        !DUPLICATES.has(g.seedKey) &&
        (g.eligibleStates.includes("NATIONAL") || g.eligibleStates.includes("DE")) &&
        g.eligibleOrgTypes.some((t) => t === "PUBLIC_CHARTER_SCHOOL" || t === "NONPROFIT_501C3"),
    )
    .map((g): SeedGrant => ({
      ...withVex(g),
      // The FTC Sibling Grant stays listed: the team it funds is a new rookie team.
      eligibleTeamStages:
        g.seedKey === "ftc-sibling-grant" ? ["ROOKIE"] : g.eligibleTeamStages.filter((s) => s !== "SIBLING"),
    }))
    .filter((g) => g.eligiblePrograms.length > 0 && g.eligibleTeamStages.length > 0);
}
