// First-admin setup. Works only while no approved admin exists, and only with the setup code.
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";
import { UserError } from "@/lib/sponsors/errors";

const digest = (v: string) => createHash("sha256").update(v).digest();

/** Limit on wrong setup codes across everyone: at most 10 tries in any hour. */
const ATTEMPT_WINDOW_MS = 60 * 60 * 1000;
const ATTEMPT_MAX = 10;
const ATTEMPT_KEY = "admin-setup-attempt";

export function setupCode(): string | null {
  const code = process.env.ADMIN_SETUP_CODE ?? (process.env.NODE_ENV === "production" ? "" : "local-setup-code");
  return code.length >= 12 ? code : null;
}

export async function hasAdmin(prisma: PrismaClient): Promise<boolean> {
  return (await prisma.user.count({ where: { role: "admin", status: "approved" } })) > 0;
}

/** Works only while there is no admin at all. Wrong codes are counted and refused past the limit. */
export async function claimAdmin(prisma: PrismaClient, userId: string, code: string): Promise<void> {
  const expected = setupCode();
  const ok = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`select pg_advisory_xact_lock(727278)`;
    const since = new Date(Date.now() - ATTEMPT_WINDOW_MS);
    const tries = await tx.verification.count({ where: { identifier: ATTEMPT_KEY, createdAt: { gte: since } } });
    if (tries >= ATTEMPT_MAX) throw new UserError("Too many tries. Wait an hour and try again.");

    const admins = await tx.user.count({ where: { role: "admin", status: "approved" } });
    const matches = !!expected && timingSafeEqual(digest(code), digest(expected));
    if (admins > 0 || !matches) {
      // Recorded and returned, not thrown, so the attempt is not rolled back with the error.
      await tx.verification.create({
        data: { id: randomUUID(), identifier: ATTEMPT_KEY, value: userId, expiresAt: new Date(Date.now() + ATTEMPT_WINDOW_MS) },
      });
      return false;
    }
    await tx.user.update({ where: { id: userId }, data: { role: "admin", status: "approved" } });
    await tx.auditLog.create({
      data: { userId, action: "first-admin", entity: "user", entityId: userId, detail: {} },
    });
    return true;
  });
  if (!ok) throw new UserError("That setup code is not valid.");
}
