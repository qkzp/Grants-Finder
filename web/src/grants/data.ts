import { normalizeEligibility } from "@core/grants/eligibility";
import { computeGrantStatus } from "@core/grants/status";
import { grantSubmissionSchema, type GrantSubmission } from "@core/grants/submission";
import type { GrantDTO, IsoDate, SeedGrant } from "@core/grants/types";

type Record_ = Omit<SeedGrant, "seedKey" | "lastVerifiedAt">;

/** Adds the computed fields the matching and grouping code expects. */
export function toGrant(
  id: string,
  g: Record_,
  today: IsoDate,
  lastVerifiedAt: IsoDate | null,
  isCommunitySubmission: boolean,
): GrantDTO {
  return {
    ...g,
    ...normalizeEligibility(g),
    ...computeGrantStatus(g, today),
    id,
    lastVerifiedAt,
    createdAt: "",
    isCommunitySubmission,
  };
}

/** Community records are written by strangers, so they are validated again before display. */
export function parseSubmission(data: unknown): GrantSubmission | null {
  const stored = data as Record<string, unknown> | null;
  const result = grantSubmissionSchema.safeParse(stored);
  return result.success ? result.data : null;
}

export function fromSubmission(id: string, s: GrantSubmission, today: IsoDate): GrantDTO {
  const { submitterName, submitterEmail, website, sourceUrl, ...rest } = s;
  // Prefixed so a submitted id can never collide with a curated one.
  return toGrant(`community-${id}`, { ...rest, sourceUrl: sourceUrl ?? s.applicationUrl }, today, null, true);
}
