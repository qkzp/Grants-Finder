import type { Queryable } from "./db";
import { UserError } from "./errors";

export interface Actor {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member";
}

export function assertAdmin(actor: Actor): void {
  if (actor.role !== "admin") throw new UserError("Only an admin can do that.");
}

export async function audit(q: Queryable, userId: string | null, action: string, entity: string, entityId = "", detail: object = {}) {
  await q.query("insert into audit_log (user_id, action, entity, entity_id, detail) values ($1, $2, $3, $4, $5::jsonb)", [
    userId, action, entity, entityId, JSON.stringify(detail),
  ]);
}
