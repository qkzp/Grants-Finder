"use server";
// Every action checks who is calling, validates input, then hands off to lib/sponsors.
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireActor } from "@/lib/session";
import * as awards from "@/lib/sponsors/awards";
import type { Actor } from "@/lib/sponsors/actor";
import { sponsorDb, type Db } from "@/lib/sponsors/db";
import type { Duplicate } from "@/lib/sponsors/duplicates";
import * as emails from "@/lib/sponsors/emails";
import { UserError } from "@/lib/sponsors/errors";
import { CHANNELS, KINDS, STAGES, STATUSES } from "@/lib/sponsors/labels";
import { parseCents } from "@/lib/sponsors/money";
import * as orgs from "@/lib/sponsors/orgs";

export interface FormState {
  error?: string;
  ok?: string;
  /** Needs a second, explicit "go ahead". */
  warning?: { message: string; confirmLabel: string; duplicates?: Duplicate[] };
}

const BASE = "/sponsors";
const NOTES_MAX = 20_000;

function explain(e: unknown): string {
  unstable_rethrow(e); // let redirects through
  if (e instanceof UserError) return e.message;
  if (e instanceof z.ZodError) return "Check the highlighted fields and try again.";
  // Never log values: they can contain contact details.
  console.error("sponsor action failed", (e as { code?: string }).code ?? (e as Error).name);
  return "That didn't work. Try again.";
}

async function run(fn: (db: Db, actor: Actor) => Promise<FormState | void>): Promise<FormState> {
  try {
    const result = await fn(sponsorDb(), await requireActor());
    revalidatePath(BASE, "layout");
    return result ?? { ok: "Saved." };
  } catch (e) {
    return { error: explain(e) };
  }
}

const str = (form: FormData, key: string, max = 4000) => z.string().max(max).parse(form.get(key) ?? "");
/** Company notes. Line breaks arrive as two characters but count as one. */
const companyNotes = (form: FormData) => {
  const value = z.string().parse(form.get("notes") ?? "").replace(/\r\n/g, "\n");
  if (value.length > NOTES_MAX) throw new UserError(`Notes can be at most ${NOTES_MAX} characters.`);
  return value;
};
const id = (form: FormData, key = "id") => z.string().uuid().parse(form.get(key));
const optionalDate = (form: FormData, key: string) => {
  const v = str(form, key);
  return v ? z.string().date().parse(v) : null;
};
const cents = (form: FormData, key: string) => {
  const raw = str(form, key).trim();
  const value = raw ? parseCents(raw) : 0;
  if (value === null) throw new UserError(`"${raw}" is not an amount. Use numbers, like 1500 or 1500.50.`);
  return value;
};
const contact = (form: FormData) => ({
  name: str(form, "contactName", 200), email: str(form, "contactEmail", 320),
  phone: str(form, "contactPhone", 60), title: str(form, "contactTitle", 200),
});

// ---- companies
export async function addOrganization(_: FormState, form: FormData): Promise<FormState> {
  return run(async (db, actor) => {
    const result = await orgs.createOrganization(
      db, actor,
      { name: str(form, "name", 200), website: str(form, "website", 500), notes: companyNotes(form), claim: form.get("claim") === "on", contact: contact(form) },
      form.get("confirm") === "yes",
    );
    if ("duplicates" in result) {
      return { warning: { message: "This may already be on the list.", confirmLabel: "It's different, add it anyway", duplicates: result.duplicates } };
    }
    redirect(`${BASE}/companies/${result.id}`);
  });
}

export async function saveOrganization(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    await orgs.updateOrganization(db, actor, id(form), {
      name: str(form, "name", 200), website: str(form, "website", 500), notes: companyNotes(form),
      status: z.enum(STATUSES).parse(form.get("status")), followUpOn: optionalDate(form, "followUpOn"),
    });
  });
}

export async function removeOrganization(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    await orgs.deleteOrganization(db, actor, id(form));
    redirect(`${BASE}/companies`);
  });
}

export async function claim(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    await orgs.claimOrganization(db, actor, id(form));
    return { ok: "It's yours." };
  });
}

export async function release(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    await orgs.releaseClaim(db, actor, id(form));
    return { ok: "Released." };
  });
}

export async function addContact(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    await orgs.addContact(db, actor, id(form, "orgId"), contact(form));
    return { ok: "Contact added." };
  });
}

export async function editContact(_: FormState, form: FormData) {
  return run(async (db, actor) => orgs.updateContact(db, actor, id(form), contact(form)));
}

export async function removeContact(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    await orgs.deleteContact(db, actor, id(form));
    return { ok: "Contact deleted." };
  });
}

export async function logOutreach(_: FormState, form: FormData): Promise<FormState> {
  return run(async (db, actor) => {
    const contactId = str(form, "contactId");
    const result = await orgs.logOutreach(
      db, actor, id(form, "orgId"),
      {
        contactId: contactId ? z.string().uuid().parse(contactId) : null,
        channel: z.enum(CHANNELS).parse(form.get("channel")),
        status: z.enum(STATUSES).parse(form.get("status")),
        occurredOn: z.string().date().parse(form.get("occurredOn")),
        note: str(form, "note"),
        followUpOn: optionalDate(form, "followUpOn"),
      },
      form.get("confirm") === "yes",
    );
    if ("claimedBy" in result) {
      return { warning: { message: `${result.claimedBy}. Check with them first.`, confirmLabel: "I checked, log it" } };
    }
    return { ok: "Logged." };
  });
}

// ---- sponsorships and grants (the company page adds these; the money screens edit them)
function awardInput(form: FormData): awards.AwardInput {
  const tier = str(form, "tierOverrideId");
  return {
    kind: z.enum(KINDS).parse(form.get("kind")),
    title: str(form, "title", 200),
    season: str(form, "season", 40),
    stage: z.enum(STAGES).parse(form.get("stage")),
    pledgedCents: cents(form, "pledged"),
    inKind: str(form, "inKind", 1000),
    tierOverrideId: tier ? z.string().uuid().parse(tier) : null,
    applyBy: optionalDate(form, "applyBy"),
    reportDue: optionalDate(form, "reportDue"),
    notes: str(form, "notes"),
  };
}

export async function addAward(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    await awards.createAward(db, actor, id(form, "orgId"), awardInput(form));
    return { ok: "Added." };
  });
}

// ---- email
export async function logEmail(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    const file = form.get("file");
    let email: emails.IncomingEmail;
    if (file instanceof File && file.size) {
      if (file.size > 3_000_000) throw new UserError("That file is over 3 MB. Paste the text instead.");
      email = await emails.parseEml(await file.arrayBuffer());
    } else {
      const sent = optionalDate(form, "sentOn");
      email = {
        source: "pasted",
        from: str(form, "from", 320).trim() || actor.email,
        to: str(form, "to", 2000).split(/[,;]/).map((s) => s.trim()).filter(Boolean),
        subject: str(form, "subject", 500),
        text: str(form, "text", 100_000),
        sentAt: sent ? new Date(`${sent}T12:00:00Z`) : undefined,
      };
    }
    const saved = await emails.ingestEmail(db, actor.id, email);
    if ("duplicate" in saved) return { ok: "That email was already logged." };
    return { ok: saved.organizationId ? "Logged and filed under its company." : "Logged. No company matched, so it's waiting below." };
  });
}

export async function fileEmail(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    if (!form.get("orgId")) throw new UserError("Choose a company first.");
    await emails.fileEmail(db, actor, id(form), id(form, "orgId"), z.enum(["contacted", "replied"]).parse(form.get("status")));
    return { ok: "Filed." };
  });
}

export async function removeEmail(_: FormState, form: FormData) {
  return run(async (db, actor) => {
    await emails.deleteEmail(db, actor, id(form));
    redirect(`${BASE}/emails`);
  });
}
