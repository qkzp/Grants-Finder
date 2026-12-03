// Sponsorships, grants, payments and tiers.
import { assertAdmin, audit, type Actor } from "./actor";
import type { Db, Queryable } from "./db";
import { UserError } from "./errors";

export interface AwardInput {
  kind: "sponsorship" | "grant";
  title: string;
  season: string;
  stage: "proposed" | "committed" | "declined";
  pledgedCents: number;
  inKind: string;
  tierOverrideId: string | null;
  applyBy: string | null;
  reportDue: string | null;
  notes: string;
}

const values = (a: AwardInput) => [
  a.kind, a.title.trim(), a.season.trim(), a.stage, a.pledgedCents, a.inKind.trim(), a.tierOverrideId, a.applyBy, a.reportDue, a.notes.trim(),
];

async function markSponsored(q: Queryable, orgId: string, actorId: string) {
  await q.query(
    "update organizations set status = 'sponsored', updated_by = $2, updated_at = now() where id = $1::uuid and status <> 'sponsored'",
    [orgId, actorId],
  );
}

export async function createAward(db: Db, actor: Actor, orgId: string, input: AwardInput): Promise<string> {
  // Overriding the tier is an admin decision.
  const award = actor.role === "admin" ? input : { ...input, tierOverrideId: null };
  return db.tx(async (q) => {
    const [{ id }] = await q.query<{ id: string }>(
      `insert into awards (kind, title, season, stage, pledged_cents, in_kind, tier_override_id, apply_by, report_due, notes,
                           organization_id, created_by, updated_by)
       values ($1::award_kind, $2, $3, $4::award_stage, $5, $6, $7::uuid, $8::date, $9::date, $10, $11::uuid, $12, $12) returning id`,
      [...values(award), orgId, actor.id],
    );
    if (award.stage === "committed") await markSponsored(q, orgId, actor.id);
    await audit(q, actor.id, "create", "award", id, { stage: award.stage, pledgedCents: award.pledgedCents });
    return id;
  });
}

export async function updateAward(db: Db, actor: Actor, awardId: string, input: AwardInput) {
  await db.tx(async (q) => {
    const [current] = await q.query<{ organization_id: string; tier_override_id: string | null }>(
      "select organization_id, tier_override_id from awards where id = $1::uuid for update",
      [awardId],
    );
    if (!current) throw new UserError("That record no longer exists.");
    const award = actor.role === "admin" ? input : { ...input, tierOverrideId: current.tier_override_id };
    if (award.stage !== "committed") {
      const [paid] = await q.query("select 1 from payments where award_id = $1::uuid limit 1", [awardId]);
      if (paid) throw new UserError("Money has been received on this, so it has to stay Committed.");
    }
    await q.query(
      `update awards set kind=$1::award_kind, title=$2, season=$3, stage=$4::award_stage, pledged_cents=$5, in_kind=$6, tier_override_id=$7::uuid,
              apply_by=$8::date, report_due=$9::date, notes=$10, updated_by=$11, updated_at=now() where id=$12::uuid`,
      [...values(award), actor.id, awardId],
    );
    if (award.stage === "committed") await markSponsored(q, current.organization_id, actor.id);
    await audit(q, actor.id, "update", "award", awardId, { stage: award.stage, pledgedCents: award.pledgedCents });
  });
}

export async function deleteAward(db: Db, actor: Actor, awardId: string) {
  assertAdmin(actor);
  await db.tx(async (q) => {
    const [paid] = await q.query("select 1 from payments where award_id = $1::uuid limit 1", [awardId]);
    if (paid) throw new UserError("Remove its payments first.");
    await q.query("delete from awards where id = $1::uuid", [awardId]);
    await audit(q, actor.id, "delete", "award", awardId);
  });
}

export async function addPayment(
  db: Db, actor: Actor, awardId: string, input: { amountCents: number; receivedOn: string; method: string; note: string },
) {
  assertAdmin(actor);
  if (!(input.amountCents > 0)) throw new UserError("Enter an amount above zero.");
  await db.tx(async (q) => {
    const [award] = await q.query<{ stage: string }>("select stage from awards where id = $1::uuid for update", [awardId]);
    if (award?.stage !== "committed") throw new UserError("Mark this as Committed before recording money.");
    const [{ id }] = await q.query<{ id: string }>(
      "insert into payments (award_id, amount_cents, received_on, method, note, recorded_by) values ($1::uuid, $2, $3::date, $4, $5, $6) returning id",
      [awardId, input.amountCents, input.receivedOn, input.method.trim(), input.note.trim(), actor.id],
    );
    await audit(q, actor.id, "create", "payment", id, { awardId, amountCents: input.amountCents });
  });
}

export async function deletePayment(db: Db, actor: Actor, paymentId: string) {
  assertAdmin(actor);
  await db.tx(async (q) => {
    const [row] = await q.query("delete from payments where id = $1::uuid returning award_id, amount_cents::float8 as cents", [paymentId]);
    if (row) await audit(q, actor.id, "delete", "payment", paymentId, row);
  });
}

export async function addTier(db: Db, actor: Actor, name: string, minAmountCents: number) {
  assertAdmin(actor);
  if (!name.trim()) throw new UserError("Give the tier a name.");
  await db.tx(async (q) => {
    const [clash] = await q.query("select 1 from tiers where lower(name) = lower($1) or min_amount_cents = $2", [name.trim(), minAmountCents]);
    if (clash) throw new UserError("A tier with that name or minimum amount already exists.");
    const [{ id }] = await q.query<{ id: string }>("insert into tiers (name, min_amount_cents) values ($1, $2) returning id", [name.trim(), minAmountCents]);
    await audit(q, actor.id, "create", "tier", id);
  });
}

export async function deleteTier(db: Db, actor: Actor, tierId: string) {
  assertAdmin(actor);
  await db.tx(async (q) => {
    await q.query("delete from tiers where id = $1::uuid", [tierId]);
    await audit(q, actor.id, "delete", "tier", tierId);
  });
}
