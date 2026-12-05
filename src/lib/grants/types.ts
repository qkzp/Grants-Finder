/**
 * Shared contracts for FIRST Grant Finder.
 *
 * Client-safe: this module never imports Prisma. Enum unions mirror prisma/schema.prisma
 * (a compile-time check in src/lib/grants/serialize.ts keeps them in sync).
 */

export const FIRST_PROGRAMS = ["FLL_EXPLORE", "FLL_CHALLENGE", "FTC", "FRC", "VEX"] as const;
export type FirstProgram = (typeof FIRST_PROGRAMS)[number];

export const TEAM_STAGES = ["ROOKIE", "SECOND_YEAR", "VETERAN", "SIBLING"] as const;
export type TeamStage = (typeof TEAM_STAGES)[number];

export const ORG_TYPES = [
  "PUBLIC_CHARTER_SCHOOL",
  "PRIVATE_SCHOOL",
  "NONPROFIT_501C3",
  "INDEPENDENT_COMMUNITY",
  "HOMESCHOOL",
] as const;
export type OrgType = (typeof ORG_TYPES)[number];

export const FUNDING_CATEGORIES = [
  "FIRST_DASHBOARD_CREDIT",
  "DIRECT_CASH",
  "IN_KIND_HARDWARE",
  "SOFTWARE_CAD",
] as const;
export type FundingCategory = (typeof FUNDING_CATEGORIES)[number];

export const SOURCE_CHANNELS = ["OFFICIAL_FIRST_PORTAL", "EXTERNAL_SPONSOR"] as const;
export type SourceChannel = (typeof SOURCE_CHANNELS)[number];

export const FREQUENCIES = ["QUARTERLY", "ANNUAL", "ROLLING"] as const;
export type Frequency = (typeof FREQUENCIES)[number];

export const PUBLISH_STATUSES = ["PUBLISHED", "PENDING"] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

/** Computed per request from openDate/dueDate/frequency against today's date in America/New_York. */
export const GRANT_STATUSES = [
  "CLOSING_SOON",
  "OPEN_NOW",
  "OPENS_SOON",
  "DATES_UNANNOUNCED",
  "CLOSED",
] as const;
export type GrantStatus = (typeof GRANT_STATUSES)[number];

/** URL value for sort. "due" = Closest Due Date (default), "amount" = Highest Amount, "recent" = Recently Opened. */
export const SORT_OPTIONS = ["due", "amount", "recent"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
export const DEFAULT_SORT: SortOption = "due";

/** Location value meaning "National Opportunities Only"; also the eligibleStates marker for nationwide grants. */
export const NATIONAL = "NATIONAL" as const;

/** Calendar date string "YYYY-MM-DD" (no time, no zone). */
export type IsoDate = string;

/** A grant as returned by GET /api/grants. Dates are date-only strings. */
export interface GrantDTO {
  id: string;
  title: string;
  organization: string;
  description: string;
  sourceChannel: SourceChannel;
  amountMin: number | null;
  amountMax: number | null;
  amountDisplay: string;
  openDate: IsoDate | null;
  dueDate: IsoDate | null;
  frequency: Frequency;
  doNotPayRegistrationFirst: boolean;
  requiresNonprofit: boolean;
  rookieOnly: boolean;
  siblingTeamEligible: boolean;
  eligiblePrograms: FirstProgram[];
  eligibleOrgTypes: OrgType[];
  eligibleTeamStages: TeamStage[];
  /** ["NATIONAL"] or USPS codes. */
  eligibleStates: string[];
  fundingCategories: FundingCategory[];
  qualifications: string[];
  /** Conditions the filter bar cannot verify; listed together under one "Verify before applying" title. */
  confirmationNeeded: string[];
  allowedUses: string[];
  applicationUrl: string;
  sourceUrl: string;
  lastVerifiedAt: IsoDate | null;
  /** Full ISO timestamp. */
  createdAt: string;
  /** True for approved community submissions (no seedKey). */
  isCommunitySubmission: boolean;
  /** Computed server-side for `today` in America/New_York. */
  status: GrantStatus;
  /** Calendar days from today to dueDate (negative once past); null when there is no dueDate. */
  daysUntilDue: number | null;
}

/** The five FIRST Team Profile filters. Undefined = "Any". */
export interface TeamProfile {
  program?: FirstProgram;
  stage?: TeamStage;
  orgType?: OrgType;
  /** USPS code (incl. "DC") or "NATIONAL" for National Opportunities Only. */
  location?: string;
  funding?: FundingCategory;
}

/** Everything the results view is derived from; mirrored 1:1 in URL search params. */
export interface GrantQuery extends TeamProfile {
  sort: SortOption;
  showClosed: boolean;
  /** Free-text keyword (sponsor, title, region…). URL key "q". */
  search?: string;
  /** Only grants that are lost if FIRST registration is paid first. URL key "payfirst". */
  payFirstOnly: boolean;
}

/** GET /api/grants 200 response. */
export interface GrantsResponse {
  grants: GrantDTO[];
  /** Equals grants.length (the live "Showing N matching FIRST grants" count). */
  total: number;
  /** The America/New_York calendar date used to compute statuses. */
  today: IsoDate;
}

/** Error body for 4xx/5xx from /api/grants. */
export interface ApiErrorResponse {
  error: string;
  /** Present on 400 validation errors; keys are GrantSubmissionInput field names. */
  fieldErrors?: Partial<Record<string, string>>;
}

/** POST /api/grants 201 response. */
export interface GrantSubmissionResponse {
  id: string;
  publishStatus: "PENDING";
}

/** Shape of each curated grant in prisma/seed-data.ts. */
export interface SeedGrant {
  /** Stable kebab-case id; never reuse. */
  seedKey: string;
  title: string;
  organization: string;
  description: string;
  sourceChannel: SourceChannel;
  amountMin: number | null;
  amountMax: number | null;
  amountDisplay: string;
  openDate: IsoDate | null;
  dueDate: IsoDate | null;
  frequency: Frequency;
  doNotPayRegistrationFirst: boolean;
  requiresNonprofit: boolean;
  eligiblePrograms: FirstProgram[];
  eligibleOrgTypes: OrgType[];
  eligibleTeamStages: TeamStage[];
  eligibleStates: string[];
  fundingCategories: FundingCategory[];
  qualifications: string[];
  confirmationNeeded: string[];
  allowedUses: string[];
  applicationUrl: string;
  sourceUrl: string;
  lastVerifiedAt: IsoDate;
}
