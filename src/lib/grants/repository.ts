/**
 * Database access for grants. Server/script only.
 *
 * findMatchingGrants pushes the team-profile filters into PostgreSQL (array containment on the
 * enum/string[] columns), then re-applies matchesProfile in memory as the single semantic source of
 * truth, computes America/New_York statuses, hides closed grants unless requested, and sorts.
 */
import type { Prisma, PrismaClient } from "../../generated/prisma/client";
import { getPrisma } from "../prisma";
import { todayInNewYork } from "./dates";
import { stateName } from "./labels";
import { matchesProfile, matchesSearch, sortGrants, stageMatchSet, stateMatchSet } from "./match";
import { profileOf } from "./query-params";
import { toGrantDTO, toGrantWriteData } from "./serialize";
import type { GrantSubmission } from "./submission";
import type { GrantQuery, GrantsResponse, IsoDate, TeamProfile } from "./types";

/** Prisma filter equivalent of matchesProfile (published grants only). */
export function buildGrantWhere(profile: TeamProfile): Prisma.GrantWhereInput {
  const and: Prisma.GrantWhereInput[] = [{ publishStatus: "PUBLISHED" }];
  if (profile.program) and.push({ eligiblePrograms: { has: profile.program } });
  if (profile.stage) and.push({ eligibleTeamStages: { hasSome: stageMatchSet(profile.stage) } });
  if (profile.orgType) and.push({ eligibleOrgTypes: { has: profile.orgType } });
  if (profile.location) and.push({ eligibleStates: { hasSome: stateMatchSet(profile.location) } });
  if (profile.funding) and.push({ fundingCategories: { has: profile.funding } });
  return { AND: and };
}

export async function findMatchingGrants(
  query: GrantQuery,
  options: { today?: IsoDate; prisma?: PrismaClient } = {},
): Promise<GrantsResponse> {
  const today = options.today ?? todayInNewYork();
  const prisma = options.prisma ?? getPrisma();
  const profile = profileOf(query);

  const rows = await prisma.grant.findMany({ where: buildGrantWhere(profile) });

  const grants = sortGrants(
    rows
      .map((row) => toGrantDTO(row, today))
      .filter((grant) => matchesProfile(grant, profile))
      .filter((grant) => !query.payFirstOnly || grant.doNotPayRegistrationFirst)
      .filter((grant) => matchesSearch(grant, query.search, stateName))
      .filter((grant) => query.showClosed || grant.status !== "CLOSED"),
    query.sort,
    today,
  );

  return { grants, total: grants.length, today };
}

/** Persist a validated community submission as PENDING (hidden until `npm run grants:approve`). */
export async function createGrantSubmission(
  submission: GrantSubmission,
  options: { prisma?: PrismaClient } = {},
): Promise<{ id: string }> {
  const prisma = options.prisma ?? getPrisma();
  const created = await prisma.grant.create({
    data: {
      ...toGrantWriteData(
        {
          ...submission,
          sourceUrl: submission.sourceUrl ?? submission.applicationUrl,
          lastVerifiedAt: null,
        },
        "PENDING",
      ),
      seedKey: null,
      submitterName: submission.submitterName,
      submitterEmail: submission.submitterEmail,
    },
    select: { id: true },
  });
  return created;
}
