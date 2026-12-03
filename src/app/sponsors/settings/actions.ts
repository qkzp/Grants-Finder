"use server";
// Server actions for the settings screens. Every one checks the signed-in user; the backend checks the admin role.
import { randomBytes } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { revalidatePath } from "next/cache";
import { addAlias, removeAlias, resetPassword, saveSettings, setMember } from "@/lib/sponsors/admin";
import { addTier, deleteTier } from "@/lib/sponsors/awards";
import { sponsorDb } from "@/lib/sponsors/db";
import { UserError } from "@/lib/sponsors/errors";
import { parseCents } from "@/lib/sponsors/money";
import { requireActor } from "@/lib/session";

export type SettingsResult = { error?: string; ok?: string } | undefined;

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

function fail(e: unknown): { error: string } {
  if (e instanceof UserError) return { error: e.message };
  console.error(e);
  return { error: "That didn't work. Try again." };
}

const MEMBER_CHANGES = ["approve", "disable", "make-admin", "make-member"] as const;

export async function setMemberAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  try {
    const actor = await requireActor();
    const change = MEMBER_CHANGES.find((c) => c === text(form, "change"));
    if (!change) throw new UserError("That change is not known.");
    await setMember(sponsorDb(), actor, text(form, "userId"), change);
    revalidatePath("/sponsors/settings");
    return { ok: "Saved." };
  } catch (e) {
    return fail(e);
  }
}

export async function addAliasAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  try {
    const actor = await requireActor();
    await addAlias(sponsorDb(), actor, text(form, "userId"), text(form, "email"));
    revalidatePath("/sponsors/settings");
    return { ok: "Address added." };
  } catch (e) {
    return fail(e);
  }
}

export async function removeAliasAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  try {
    const actor = await requireActor();
    await removeAlias(sponsorDb(), actor, text(form, "email"));
    revalidatePath("/sponsors/settings");
    return { ok: "Address removed." };
  } catch (e) {
    return fail(e);
  }
}

/** Makes a one-off password, stores only its hash, and shows it once to the admin. */
export async function resetPasswordAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  try {
    const actor = await requireActor();
    const temporary = randomBytes(9).toString("base64url");
    await resetPassword(sponsorDb(), actor, text(form, "userId"), await hashPassword(temporary));
    revalidatePath("/sponsors/settings");
    const name = text(form, "name").slice(0, 100);
    return { ok: `Temporary password for ${name || "this member"}: ${temporary}. Share it privately; they should change it after signing in.` };
  } catch (e) {
    return fail(e);
  }
}

export async function saveSettingsAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  try {
    const actor = await requireActor();
    await saveSettings(sponsorDb(), actor, {
      groupName: text(form, "groupName"),
      currency: text(form, "currency"),
      timeZone: text(form, "timeZone"),
    });
    revalidatePath("/sponsors", "layout");
    return { ok: "Saved." };
  } catch (e) {
    return fail(e);
  }
}

export async function addTierAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  try {
    const actor = await requireActor();
    const cents = parseCents(text(form, "min"));
    if (cents === null) throw new UserError("The minimum must be a plain amount, such as 5000 or 5,000.");
    await addTier(sponsorDb(), actor, text(form, "name"), cents);
    revalidatePath("/sponsors/settings");
    return { ok: "Tier added." };
  } catch (e) {
    return fail(e);
  }
}

export async function removeTierAction(_prev: SettingsResult, form: FormData): Promise<SettingsResult> {
  try {
    const actor = await requireActor();
    await deleteTier(sponsorDb(), actor, text(form, "id"));
    revalidatePath("/sponsors/settings");
    return { ok: "Tier removed." };
  } catch (e) {
    return fail(e);
  }
}
