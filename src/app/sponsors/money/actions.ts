"use server";
// Server actions for the money screens. Every one checks the signed-in user; the backend checks the role again.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addPayment, deleteAward, deletePayment, updateAward, type AwardInput } from "@/lib/sponsors/awards";
import { sponsorDb } from "@/lib/sponsors/db";
import { UserError } from "@/lib/sponsors/errors";
import { KINDS, STAGES } from "@/lib/sponsors/labels";
import { parseCents } from "@/lib/sponsors/money";
import { requireActor } from "@/lib/session";

export type MoneyResult = { error?: string; ok?: string } | undefined;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

function uuid(value: string): string {
  if (!UUID.test(value)) throw new UserError("That record could not be found.");
  return value;
}

/** Empty is null. Anything else must be a real YYYY-MM-DD date. */
function dateOrNull(value: string, label: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(`${v}T00:00:00Z`))) {
    throw new UserError(`${label} must be a real date.`);
  }
  return v;
}

function amount(value: string, label: string): number {
  const cents = parseCents(value);
  if (cents === null) throw new UserError(`${label} must be a plain amount, such as 2500 or 2,500.50.`);
  return cents;
}

function fail(e: unknown): { error: string } {
  if (e instanceof UserError) return { error: e.message };
  console.error(e);
  return { error: "That didn't work. Try again." };
}

export async function saveAward(_prev: MoneyResult, form: FormData): Promise<MoneyResult> {
  try {
    const actor = await requireActor();
    const id = uuid(text(form, "id"));
    const kind = KINDS.find((k) => k === text(form, "kind"));
    const stage = STAGES.find((s) => s === text(form, "stage"));
    if (!kind || !stage) throw new UserError("Choose a type and where it stands.");
    const input: AwardInput = {
      kind,
      title: text(form, "title"),
      season: text(form, "season"),
      stage,
      pledgedCents: text(form, "pledged").trim() ? amount(text(form, "pledged"), "The amount") : 0,
      inKind: text(form, "inKind"),
      tierOverrideId: text(form, "tierOverrideId") ? uuid(text(form, "tierOverrideId")) : null,
      applyBy: dateOrNull(text(form, "applyBy"), "Apply by"),
      reportDue: dateOrNull(text(form, "reportDue"), "Report due"),
      notes: text(form, "notes"),
    };
    await updateAward(sponsorDb(), actor, id, input);
    revalidatePath(`/sponsors/money/${id}`);
    revalidatePath("/sponsors/money");
    return { ok: "Saved." };
  } catch (e) {
    return fail(e);
  }
}

export async function addPaymentAction(_prev: MoneyResult, form: FormData): Promise<MoneyResult> {
  try {
    const actor = await requireActor();
    const awardId = uuid(text(form, "awardId"));
    const receivedOn = dateOrNull(text(form, "receivedOn"), "Date received");
    if (!receivedOn) throw new UserError("Enter the date the money was received.");
    await addPayment(sponsorDb(), actor, awardId, {
      amountCents: amount(text(form, "amount"), "The amount"),
      receivedOn,
      method: text(form, "method"),
      note: text(form, "note"),
    });
    revalidatePath(`/sponsors/money/${awardId}`);
    return { ok: "Payment recorded." };
  } catch (e) {
    return fail(e);
  }
}

export async function removePayment(_prev: MoneyResult, form: FormData): Promise<MoneyResult> {
  try {
    const actor = await requireActor();
    const id = uuid(text(form, "id"));
    await deletePayment(sponsorDb(), actor, id);
    revalidatePath("/sponsors/money", "layout");
    return { ok: "Payment removed." };
  } catch (e) {
    return fail(e);
  }
}

export async function removeAward(_prev: MoneyResult, form: FormData): Promise<MoneyResult> {
  let deleted = false;
  try {
    const actor = await requireActor();
    await deleteAward(sponsorDb(), actor, uuid(text(form, "id")));
    deleted = true;
  } catch (e) {
    return fail(e);
  }
  // redirect() throws, so it stays outside the try block.
  if (deleted) redirect("/sponsors/money");
  return undefined;
}
