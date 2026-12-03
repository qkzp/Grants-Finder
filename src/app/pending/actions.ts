"use server";
import { claimAdmin } from "@/lib/auth-setup";
import { UserError } from "@/lib/sponsors/errors";
import { getPrisma } from "@/lib/prisma";
import { getUser } from "@/lib/session";

export interface ClaimState {
  error?: string;
  done?: boolean;
}

export async function claimAdminAction(_prev: ClaimState, formData: FormData): Promise<ClaimState> {
  const user = await getUser();
  if (!user) return { error: "Sign in first." };
  try {
    await claimAdmin(getPrisma(), user.id, String(formData.get("code") ?? ""));
    return { done: true };
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    throw e;
  }
}
