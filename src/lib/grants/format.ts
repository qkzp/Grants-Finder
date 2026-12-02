/** Display formatting shared by cards and the detail modal. Client-safe. */
import { formatDisplayDate } from "./dates";
import { stateName } from "./labels";
import { NATIONAL, type GrantDTO } from "./types";

type DateFields = Pick<GrantDTO, "openDate" | "dueDate" | "frequency" | "status">;

/** Text for the "Opens" slot. */
export function formatOpenDate(grant: DateFields): string {
  if (grant.openDate) return formatDisplayDate(grant.openDate) ?? grant.openDate;
  if (grant.frequency === "ROLLING") return "Rolling";
  return "Not announced";
}

/** Text for the "Due" slot. */
export function formatDueDate(grant: DateFields): string {
  if (grant.dueDate) return formatDisplayDate(grant.dueDate) ?? grant.dueDate;
  if (grant.frequency === "ROLLING") return "Rolling — apply anytime";
  if (grant.status === "OPEN_NOW") return "No posted deadline";
  return "Next cycle not announced";
}

/** "Nationwide" or "Delaware, Pennsylvania +3 more". */
export function formatEligibleStates(states: string[], max = 3): string {
  if (states.length === 0 || states.includes(NATIONAL)) return "Nationwide (U.S.)";
  const names = states.map(stateName);
  if (names.length <= max) return names.join(", ");
  return `${names.slice(0, max).join(", ")} +${names.length - max} more`;
}

/** Full list of eligible state names (for the detail modal). */
export function listEligibleStates(states: string[]): string[] {
  if (states.length === 0 || states.includes(NATIONAL)) return ["Nationwide (U.S.)"];
  return states.map(stateName);
}

/** True when teams can act on the application link right now (or soon). */
export function isApplyable(grant: Pick<GrantDTO, "status">): boolean {
  return grant.status === "OPEN_NOW" || grant.status === "CLOSING_SOON" || grant.status === "OPENS_SOON";
}
