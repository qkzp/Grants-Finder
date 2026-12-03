// Who is asking. Role, status and verification are read from the database on every request.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { readSession } from "./auth";
import { UserError } from "@/lib/sponsors/errors";

export type Role = "admin" | "member";
export type Status = "pending" | "approved" | "disabled";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  /** False for a new account whose address has not been confirmed. Shown to admins before approval. */
  emailVerified: boolean;
}

/** Better Auth routes that return session data. They pass through readSession before the handler runs. */
const SESSION_DATA_ROUTES = new Set(["/get-session", "/list-sessions"]);

export function isSessionDataRoute(pathname: string): boolean {
  return SESSION_DATA_ROUTES.has(pathname.replace(/\/+$/, "").replace(/^.*\/api\/auth/, ""));
}

export const getUser = cache(async (): Promise<SessionUser | null> => {
  const result = await readSession(await headers());
  if (!result) return null;
  const u = result.user as typeof result.user & { role: Role; status: Status };
  return { id: u.id, name: u.name, email: u.email, role: u.role, status: u.status, emailVerified: u.emailVerified };
});

/** For pages: sends the visitor where they belong. */
export async function requirePage(role?: "admin"): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  if (user.status !== "approved") redirect("/pending");
  if (role === "admin" && user.role !== "admin") redirect("/");
  return user;
}

/** For actions and API routes: refuses instead of redirecting. */
export async function requireActor(): Promise<SessionUser> {
  const user = await getUser();
  if (!user || user.status !== "approved") throw new UserError("Please sign in again.");
  return user;
}
