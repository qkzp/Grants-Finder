/**
 * Prisma row <-> API DTO / write-data mapping. Server/script only (imports generated Prisma types).
 */
import type { Grant, Prisma } from "../../generated/prisma/client";
import type * as PrismaEnums from "../../generated/prisma/enums";
import { dateToIso, isoToDate } from "./dates";
import { normalizeEligibility } from "./eligibility";
import { computeGrantStatus } from "./status";
import type * as Contract from "./types";
import type { GrantDTO, IsoDate, PublishStatus } from "./types";

// --- Compile-time guard: contract unions must equal the Prisma schema enums. -------------------
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Assert<T extends true> = T;
export type EnumContractInSync = [
  Assert<Same<PrismaEnums.FirstProgram, Contract.FirstProgram>>,
  Assert<Same<PrismaEnums.TeamStage, Contract.TeamStage>>,
  Assert<Same<PrismaEnums.OrgType, Contract.OrgType>>,
  Assert<Same<PrismaEnums.FundingCategory, Contract.FundingCategory>>,
  Assert<Same<PrismaEnums.SourceChannel, Contract.SourceChannel>>,
  Assert<Same<PrismaEnums.Frequency, Contract.Frequency>>,
  Assert<Same<PrismaEnums.PublishStatus, Contract.PublishStatus>>,
];

/** Public DTO. Never exposes seedKey, publishStatus or submitter contact details. */
export function toGrantDTO(grant: Grant, today: IsoDate): GrantDTO {
  const openDate = dateToIso(grant.openDate);
  const dueDate = dateToIso(grant.dueDate);
  const { status, daysUntilDue } = computeGrantStatus(
    { openDate, dueDate, frequency: grant.frequency },
    today,
  );
  return {
    id: grant.id,
    title: grant.title,
    organization: grant.organization,
    description: grant.description,
    sourceChannel: grant.sourceChannel,
    amountMin: grant.amountMin,
    amountMax: grant.amountMax,
    amountDisplay: grant.amountDisplay,
    openDate,
    dueDate,
    frequency: grant.frequency,
    doNotPayRegistrationFirst: grant.doNotPayRegistrationFirst,
    requiresNonprofit: grant.requiresNonprofit,
    rookieOnly: grant.rookieOnly,
    siblingTeamEligible: grant.siblingTeamEligible,
    eligiblePrograms: grant.eligiblePrograms,
    eligibleOrgTypes: grant.eligibleOrgTypes,
    eligibleTeamStages: grant.eligibleTeamStages,
    eligibleStates: grant.eligibleStates,
    fundingCategories: grant.fundingCategories,
    qualifications: grant.qualifications,
    confirmationNeeded: grant.confirmationNeeded,
    allowedUses: grant.allowedUses,
    applicationUrl: grant.applicationUrl,
    sourceUrl: grant.sourceUrl,
    lastVerifiedAt: dateToIso(grant.lastVerifiedAt),
    createdAt: grant.createdAt.toISOString(),
    isCommunitySubmission: grant.seedKey === null,
    status,
    daysUntilDue,
  };
}

/** Fields shared by curated seed grants and community submissions. */
export interface GrantWriteInput {
  title: string;
  organization: string;
  description: string;
  sourceChannel: Contract.SourceChannel;
  amountMin: number | null;
  amountMax: number | null;
  amountDisplay: string;
  openDate: IsoDate | null;
  dueDate: IsoDate | null;
  frequency: Contract.Frequency;
  doNotPayRegistrationFirst: boolean;
  requiresNonprofit: boolean;
  eligiblePrograms: Contract.FirstProgram[];
  eligibleOrgTypes: Contract.OrgType[];
  eligibleTeamStages: Contract.TeamStage[];
  eligibleStates: string[];
  fundingCategories: Contract.FundingCategory[];
  qualifications: string[];
  confirmationNeeded: string[];
  allowedUses: string[];
  applicationUrl: string;
  sourceUrl: string;
  lastVerifiedAt: IsoDate | null;
}

/**
 * Normalized Prisma write data. Derives rookieOnly / siblingTeamEligible / requiresNonprofit from the
 * eligibility arrays (see eligibility.ts) and converts date-only strings to @db.Date values.
 */
export function toGrantWriteData(
  input: GrantWriteInput,
  publishStatus: PublishStatus,
): Omit<Prisma.GrantCreateInput, "seedKey" | "submitterName" | "submitterEmail"> {
  const eligibility = normalizeEligibility(input);
  return {
    title: input.title.trim(),
    organization: input.organization.trim(),
    description: input.description.trim(),
    sourceChannel: input.sourceChannel,
    amountMin: input.amountMin,
    amountMax: input.amountMax,
    amountDisplay: input.amountDisplay.trim(),
    openDate: isoToDate(input.openDate),
    dueDate: isoToDate(input.dueDate),
    frequency: input.frequency,
    doNotPayRegistrationFirst: input.doNotPayRegistrationFirst,
    requiresNonprofit: eligibility.requiresNonprofit,
    rookieOnly: eligibility.rookieOnly,
    siblingTeamEligible: eligibility.siblingTeamEligible,
    eligiblePrograms: Array.from(new Set(input.eligiblePrograms)),
    eligibleOrgTypes: eligibility.eligibleOrgTypes,
    eligibleTeamStages: eligibility.eligibleTeamStages,
    eligibleStates: Array.from(new Set(input.eligibleStates.map((s) => s.toUpperCase()))),
    fundingCategories: Array.from(new Set(input.fundingCategories)),
    qualifications: input.qualifications,
    confirmationNeeded: input.confirmationNeeded,
    allowedUses: input.allowedUses,
    applicationUrl: input.applicationUrl,
    sourceUrl: input.sourceUrl,
    publishStatus,
    lastVerifiedAt: isoToDate(input.lastVerifiedAt),
  };
}
