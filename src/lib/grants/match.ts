/**
 * FIRST team-profile matching and result ordering. Pure functions, client-safe.
 *
 * Matching semantics (every unset filter = "Any"):
 * - program  → grant.eligiblePrograms contains it.
 * - stage    → grant.eligibleTeamStages intersects stageMatchSet(stage). A first-year ("Rookie")
 *              team also matches sibling-team grants, because a sibling team *is* a first-year team
 *              (e.g. a school adding a second FTC team). Those grants carry a confirmation note that
 *              the organization must already have a team. Veteran/2nd-year never see first-year-only
 *              grants.
 * - orgType  → grant.eligibleOrgTypes contains it (501(c)(3)-only grants list only NONPROFIT_501C3).
 * - location → state code: grant is NATIONAL or lists that state.
 *              "NATIONAL" (National Opportunities Only): grant is NATIONAL.
 * - funding  → grant.fundingCategories contains it.
 */
import { diffCalendarDays } from "./dates";
import {
  NATIONAL,
  type FirstProgram,
  type FundingCategory,
  type GrantDTO,
  type GrantStatus,
  type IsoDate,
  type OrgType,
  type SortOption,
  type TeamProfile,
  type TeamStage,
} from "./types";

/** Grant stages that satisfy a team at `stage`. */
export function stageMatchSet(stage: TeamStage): TeamStage[] {
  return stage === "ROOKIE" ? ["ROOKIE", "SIBLING"] : [stage];
}

/** Values of grant.eligibleStates that satisfy `location`. */
export function stateMatchSet(location: string): string[] {
  return location === NATIONAL ? [NATIONAL] : [location, NATIONAL];
}

export interface MatchableGrant {
  eligiblePrograms: FirstProgram[];
  eligibleTeamStages: TeamStage[];
  eligibleOrgTypes: OrgType[];
  eligibleStates: string[];
  fundingCategories: FundingCategory[];
}

export function matchesProfile(grant: MatchableGrant, profile: TeamProfile): boolean {
  if (profile.program && !grant.eligiblePrograms.includes(profile.program)) return false;
  if (profile.stage) {
    const accepted = stageMatchSet(profile.stage);
    if (!grant.eligibleTeamStages.some((s) => accepted.includes(s))) return false;
  }
  if (profile.orgType && !grant.eligibleOrgTypes.includes(profile.orgType)) return false;
  if (profile.location) {
    const accepted = stateMatchSet(profile.location);
    if (!grant.eligibleStates.some((s) => accepted.includes(s))) return false;
  }
  if (profile.funding && !grant.fundingCategories.includes(profile.funding)) return false;
  return true;
}

// ---------------------------------------------------------------------------------------------
// Sorting. Closed grants (included by default; hidden when "Show closed grants" is off) always sort last.
// ---------------------------------------------------------------------------------------------

const NO_DUE_DATE_ORDER: Record<GrantStatus, number> = {
  CLOSING_SOON: 0,
  OPEN_NOW: 0, // rolling / open with no posted deadline
  OPENS_SOON: 1,
  DATES_UNANNOUNCED: 2,
  CLOSED: 3,
};

type Comparator = (a: GrantDTO, b: GrantDTO) => number;

const byTitle: Comparator = (a, b) =>
  a.title.localeCompare(b.title, "en", { sensitivity: "base" }) || a.id.localeCompare(b.id);

/** Closest Due Date: dated deadlines soonest-first, then undated (rolling → opens soon → unannounced). */
const byDueDate: Comparator = (a, b) => {
  if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate) || byTitle(a, b);
  if (a.dueDate) return -1;
  if (b.dueDate) return 1;
  return NO_DUE_DATE_ORDER[a.status] - NO_DUE_DATE_ORDER[b.status] || byTitle(a, b);
};

const amountOf = (g: GrantDTO): number | null => g.amountMax ?? g.amountMin;

/** Highest Amount: largest dollar value first; non-dollar awards (in-kind, % credit) after. */
const byAmount: Comparator = (a, b) => {
  const x = amountOf(a);
  const y = amountOf(b);
  if (x !== null && y !== null && x !== y) return y - x;
  if (x !== null && y === null) return -1;
  if (x === null && y !== null) return 1;
  return byDueDate(a, b);
};

/** Recently Opened: grants that have opened, newest openDate first; then everything else by due date. */
function byRecentlyOpened(today: IsoDate): Comparator {
  const openedOn = (g: GrantDTO) => (g.openDate && g.openDate <= today ? g.openDate : null);
  return (a, b) => {
    const x = openedOn(a);
    const y = openedOn(b);
    if (x && y) return y.localeCompare(x) || byDueDate(a, b);
    if (x) return -1;
    if (y) return 1;
    return byDueDate(a, b);
  };
}

/** Closed grants: most recently closed first. */
const byClosedRecency: Comparator = (a, b) =>
  (b.dueDate ?? "").localeCompare(a.dueDate ?? "") || byTitle(a, b);

/** Returns a new, sorted array. */
export function sortGrants(grants: GrantDTO[], sort: SortOption, today: IsoDate): GrantDTO[] {
  const primary: Comparator =
    sort === "amount" ? byAmount : sort === "recent" ? byRecentlyOpened(today) : byDueDate;
  return [...grants].sort((a, b) => {
    const aClosed = a.status === "CLOSED";
    const bClosed = b.status === "CLOSED";
    if (aClosed !== bClosed) return aClosed ? 1 : -1;
    return aClosed ? byClosedRecency(a, b) : primary(a, b);
  });
}

/** Days from `today` to `iso` (helper re-exported for UI copy). */
export function daysFromToday(iso: IsoDate, today: IsoDate): number {
  return diffCalendarDays(today, iso);
}

/**
 * Keyword match for the rail's search box: every whitespace-separated term must appear in the
 * grant's title, sponsor, description, programs, or eligible state names/codes (case-insensitive).
 */
export function matchesSearch(
  grant: Pick<GrantDTO, "title" | "organization" | "description" | "eligiblePrograms" | "eligibleStates">,
  search: string | undefined,
  stateNameOf: (code: string) => string = (c) => c,
): boolean {
  const terms = (search ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = [
    grant.title,
    grant.organization,
    grant.description,
    grant.eligiblePrograms.join(" ").replace(/_/g, " "),
    grant.eligibleStates.join(" "),
    grant.eligibleStates.map(stateNameOf).join(" "),
  ]
    .join(" \u0001 ")
    .toLowerCase();
  return terms.every((term) => haystack.includes(term));
}
