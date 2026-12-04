/** Teams, their members and groups. firestore.rules enforces the same limits; keep the two in step. */
import { z } from "zod";

export const ROLES = ["mod", "member"] as const;
export const ROLE_LABEL = { mod: "Mod", member: "Member" } as const;
export const MEMBER_STATUSES = ["pending", "approved", "disabled"] as const;

export const teamName = z.string().trim().min(1, "Team name is required.").max(80, "Keep this under 80 characters.");
export const groupName = z.string().trim().min(1, "Group name is required.").max(60, "Keep this under 60 characters.");

export const teamSchema = z.object({ name: z.string(), createdBy: z.string() });
export type Team = z.infer<typeof teamSchema> & { id: string };

export const memberSchema = z.object({
  name: z.string(),
  email: z.string(),
  role: z.enum(ROLES),
  status: z.enum(MEMBER_STATUSES),
});
/** The document id is the person's uid. */
export type TeamMember = z.infer<typeof memberSchema>;

export interface Group {
  id: string;
  name: string;
  memberIds: string[];
}

/** A team code is the team's database id. Accepts the code or a whole invite link. */
export function parseTeamCode(input: string): string | null {
  const last = input.trim().split("/").filter(Boolean).at(-1) ?? "";
  return /^[A-Za-z0-9]{20}$/.test(last) ? last : null;
}

export const inviteLink = (teamId: string) => `${location.origin}${location.pathname}#/teams/join/${teamId}`;
