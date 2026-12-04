/** Runs inside `npm run test:rules` (Firestore emulator; needs Java). */
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import {
  addDoc, arrayRemove, arrayUnion, collection, collectionGroup, deleteDoc, doc, getDoc, getDocs, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from "firebase/firestore";

let env: RulesTestEnvironment;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-grants",
    firestore: { rules: readFileSync(new URL("../../firestore.rules", import.meta.url), "utf8") },
  });
});
after(() => env.cleanup());

const as = (uid: string, verified = true) =>
  env.authenticatedContext(uid, { email: `${uid}@x.test`, email_verified: verified }).firestore();
const unverified = (uid: string) => as(uid, false);
const anon = () => env.unauthenticatedContext().firestore();
type Db = ReturnType<typeof as>;

// ---- Documents as the client writes them -------------------------------------

const member = (uid: string, role = "member", status = "pending", extra: object = {}) => ({
  name: uid, email: `${uid}@x.test`, role, status, joinedAt: serverTimestamp(), ...extra,
});
const team = (uid: string, extra: object = {}) => ({ name: "Robots", createdBy: uid, createdAt: serverTimestamp(), ...extra });
const pointer = () => ({ addedAt: serverTimestamp() });
const group = (extra: object = {}) => ({ name: "Build", memberIds: [], createdAt: serverTimestamp(), ...extra });
const company = (uid: string, extra: object = {}) => ({
  name: "Acme", website: "", contactName: "", contactEmail: "", contactPhone: "", notes: "",
  status: "planned", followUpOn: "", claimedBy: "", claimedByName: "",
  createdBy: uid, createdAt: serverTimestamp(), updatedBy: uid, updatedAt: serverTimestamp(), ...extra,
});
const change = (uid: string, extra: object) => ({ ...extra, updatedBy: uid, updatedAt: serverTimestamp() });
const outreach = (uid: string, extra: object = {}) => ({
  occurredOn: "2026-12-01", channel: "email", status: "contacted", note: "hi",
  recordedBy: uid, recordedByName: uid, createdAt: serverTimestamp(), ...extra,
});
const award = (uid: string, extra: object = {}) => ({
  companyId: "c1", companyName: "Acme", kind: "sponsorship", title: "", season: "", stage: "proposed",
  pledgedCents: 100, inKind: "", applyBy: "", reportDue: "", notes: "", payments: [],
  createdBy: uid, createdAt: serverTimestamp(), updatedBy: uid, updatedAt: serverTimestamp(), ...extra,
});
const payment = { amountCents: 50, receivedOn: "2026-12-01", method: "Check", key: "k1" };

/** The batch teams/data.ts createTeam makes. */
function createTeam(db: Db, uid: string, teamId: string, teamExtra: object = {}, memberExtra: object = {}) {
  const batch = writeBatch(db);
  batch.set(doc(db, `teams/${teamId}`), team(uid, teamExtra));
  batch.set(doc(db, `teams/${teamId}/members/${uid}`), member(uid, "mod", "approved", memberExtra));
  batch.set(doc(db, `users/${uid}/teams/${teamId}`), pointer());
  return batch.commit();
}
/** The batch teams/data.ts leaveTeam makes. */
function leaveTeam(db: Db, uid: string, teamId: string) {
  const batch = writeBatch(db);
  batch.delete(doc(db, `teams/${teamId}/members/${uid}`));
  batch.delete(doc(db, `users/${uid}/teams/${teamId}`));
  return batch.commit();
}

// ---- Fixture ------------------------------------------------------------------
// t1: mo is the mod; amy and ben are members; pat is waiting; dee is turned off.
// t2: zed is the mod; yan is a member. root is a site admin and on no team.

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const add = (path: string, data: object) => setDoc(doc(db, path), data);
    await add("admins/root", { since: serverTimestamp() });
    await add("teams/t1", team("mo", { name: "One" }));
    await add("teams/t1/members/mo", member("mo", "mod", "approved"));
    await add("teams/t1/members/amy", member("amy", "member", "approved"));
    await add("teams/t1/members/ben", member("ben", "member", "approved"));
    await add("teams/t1/members/pat", member("pat"));
    await add("teams/t1/members/dee", member("dee", "member", "disabled"));
    await add("teams/t1/groups/g1", group());
    await add("teams/t1/companies/c1", company("mo"));
    await add("teams/t1/companies/c1/outreach/o1", outreach("mo"));
    await add("teams/t1/awards/a1", award("mo"));
    await add("teams/t2", team("zed", { name: "Two" }));
    await add("teams/t2/members/zed", member("zed", "mod", "approved"));
    await add("teams/t2/members/yan", member("yan", "member", "approved"));
    await add("teams/t2/companies/c2", company("zed"));
  });
});

/** Every read and write of team data that an approved person could make in t1. */
async function assertShutOut(db: Db, uid: string) {
  await assertFails(getDocs(collection(db, "teams/t1/members")));
  await assertFails(getDoc(doc(db, "teams/t1/members/amy")));
  await assertFails(getDoc(doc(db, "teams/t1/groups/g1")));
  await assertFails(getDocs(collection(db, "teams/t1/groups")));
  await assertFails(getDoc(doc(db, "teams/t1/companies/c1")));
  await assertFails(getDocs(collection(db, "teams/t1/companies")));
  await assertFails(getDocs(collection(db, "teams/t1/companies/c1/outreach")));
  await assertFails(getDoc(doc(db, "teams/t1/awards/a1")));
  await assertFails(getDocs(collection(db, "teams/t1/awards")));

  await assertFails(updateDoc(doc(db, "teams/t1"), { name: "Mine" }));
  await assertFails(updateDoc(doc(db, "teams/t1/members/pat"), { status: "approved" }));
  await assertFails(deleteDoc(doc(db, "teams/t1/members/amy")));
  await assertFails(setDoc(doc(db, "teams/t1/groups/g2"), group()));
  await assertFails(updateDoc(doc(db, "teams/t1/groups/g1"), { memberIds: arrayUnion(uid) }));
  await assertFails(deleteDoc(doc(db, "teams/t1/groups/g1")));
  await assertFails(setDoc(doc(db, "teams/t1/companies/new"), company(uid)));
  await assertFails(updateDoc(doc(db, "teams/t1/companies/c1"), change(uid, { notes: "x" })));
  await assertFails(deleteDoc(doc(db, "teams/t1/companies/c1")));
  await assertFails(setDoc(doc(db, "teams/t1/companies/c1/outreach/new"), outreach(uid)));
  await assertFails(deleteDoc(doc(db, "teams/t1/companies/c1/outreach/o1")));
  await assertFails(setDoc(doc(db, "teams/t1/awards/new"), award(uid)));
  await assertFails(updateDoc(doc(db, "teams/t1/awards/a1"), change(uid, { notes: "x" })));
  await assertFails(deleteDoc(doc(db, "teams/t1/awards/a1")));
}

// ---- Verification --------------------------------------------------------------

test("an unverified email gets nowhere, even with an approved mod record", async () => {
  const db = unverified("mo");
  await assertFails(getDoc(doc(db, "teams/t1")));
  await assertFails(getDoc(doc(db, "teams/t1/members/mo")));
  await assertShutOut(db, "mo");
  await assertFails(createTeam(db, "mo", "t3"));
  await assertFails(setDoc(doc(db, "users/mo/teams/t1"), pointer()));
  await assertFails(getDocs(collection(db, "users/mo/teams")));

  const kit = unverified("kit");
  await assertFails(setDoc(doc(kit, "teams/t1/members/kit"), member("kit")));
  await assertFails(leaveTeam(unverified("amy"), "amy", "t1"));
});

test("signed-out people get no team data", async () => {
  await assertFails(getDoc(doc(anon(), "teams/t1")));
  await assertFails(getDoc(doc(anon(), "teams/t1/members/amy")));
  await assertShutOut(anon(), "anon");
  await assertFails(createTeam(anon(), "anon", "t3"));
});

// ---- Creating a team -----------------------------------------------------------

test("creating a team makes the creator its first mod", async () => {
  const db = as("kit");
  await assertSucceeds(createTeam(db, "kit", "t3"));
  await assertSucceeds(getDocs(collection(db, "teams/t3/members")));
  await assertSucceeds(setDoc(doc(db, "teams/t3/companies/c1"), company("kit")));
});

test("a team cannot be created badly or without its mod", async () => {
  const db = as("kit");
  await assertFails(setDoc(doc(db, "teams/t3"), team("kit")));
  await assertFails(setDoc(doc(db, "teams/t3/members/kit"), member("kit", "mod", "approved")));
  await assertFails(createTeam(db, "kit", "t3", { createdBy: "mo" }));
  await assertFails(createTeam(db, "kit", "t3", { createdAt: new Date(2020, 0, 1) }));
  await assertFails(createTeam(db, "kit", "t3", { name: "" }));
  await assertFails(createTeam(db, "kit", "t3", { name: "x".repeat(81) }));
  await assertFails(createTeam(db, "kit", "t3", { extra: 1 }));
  await assertFails(createTeam(db, "kit", "t3", {}, { role: "member" }));
  await assertFails(createTeam(db, "kit", "t3", {}, { status: "pending" }));
  await assertFails(createTeam(db, "kit", "t3", {}, { role: "member", status: "pending" }));
  await assertFails(createTeam(db, "kit", "t3", {}, { email: "mo@x.test" }));

  // Deleting the mod record again in the same batch would leave nobody in charge.
  const batch = writeBatch(db);
  batch.set(doc(db, "teams/t3"), team("kit"));
  batch.set(doc(db, "teams/t3/members/kit"), member("kit", "mod", "approved"));
  batch.delete(doc(db, "teams/t3/members/kit"));
  await assertFails(batch.commit());

  // Nor can the batch add a second person.
  const two = writeBatch(db);
  two.set(doc(db, "teams/t3"), team("kit"));
  two.set(doc(db, "teams/t3/members/kit"), member("kit", "mod", "approved"));
  two.set(doc(db, "teams/t3/members/amy"), member("amy", "mod", "approved"));
  await assertFails(two.commit());
});

test("nobody can make themselves mod of someone else's team", async () => {
  const db = as("kit");
  await assertFails(setDoc(doc(db, "teams/t1/members/kit"), member("kit", "mod", "approved")));
  await assertFails(setDoc(doc(db, "teams/t1/members/kit"), member("kit", "mod", "pending")));
  await assertFails(setDoc(doc(db, "teams/t1/members/kit"), member("kit", "member", "approved")));
  // Taking over by "creating" the team again.
  await assertFails(createTeam(db, "kit", "t1"));
  await assertFails(createTeam(db, "kit", "t1", { createdAt: new Date(2020, 0, 1) }));
  // Creating a team of your own does not help with another one in the same batch.
  const batch = writeBatch(db);
  batch.set(doc(db, "teams/t3"), team("kit"));
  batch.set(doc(db, "teams/t3/members/kit"), member("kit", "mod", "approved"));
  batch.set(doc(db, "teams/t1/members/kit"), member("kit", "mod", "approved"));
  await assertFails(batch.commit());
});

test("a team's name can be read by id, never listed; only mods rename and nobody deletes", async () => {
  await assertSucceeds(getDoc(doc(as("kit"), "teams/t1")));
  await assertSucceeds(getDoc(doc(as("kit"), "teams/missing")));
  await assertFails(getDocs(collection(as("mo"), "teams")));
  await assertFails(getDocs(query(collection(as("mo"), "teams"), where("createdBy", "==", "mo"))));
  await assertFails(updateDoc(doc(as("amy"), "teams/t1"), { name: "Mine" }));
  await assertFails(updateDoc(doc(as("mo"), "teams/t1"), { name: "" }));
  await assertFails(updateDoc(doc(as("mo"), "teams/t1"), { name: "x".repeat(81) }));
  await assertFails(updateDoc(doc(as("mo"), "teams/t1"), { createdBy: "amy" }));
  await assertSucceeds(updateDoc(doc(as("mo"), "teams/t1"), { name: "Renamed" }));
  await assertFails(deleteDoc(doc(as("mo"), "teams/t1")));
});

// ---- Joining -------------------------------------------------------------------

test("joining: ask, wait, get approved", async () => {
  const db = as("kit");
  const mine = doc(db, "teams/t1/members/kit");
  await assertSucceeds(getDoc(mine));
  await assertFails(setDoc(mine, member("kit", "member", "pending", { email: "mo@x.test" })));
  await assertFails(setDoc(mine, member("kit", "member", "pending", { name: "x".repeat(101) })));
  await assertFails(setDoc(mine, member("kit", "member", "pending", { extra: 1 })));
  await assertFails(setDoc(mine, member("kit", "member", "pending", { joinedAt: new Date(2020, 0, 1) })));
  await assertFails(setDoc(doc(db, "teams/t1/members/someone"), member("kit")));
  await assertFails(setDoc(doc(db, "teams/missing/members/kit"), member("kit")));

  await assertSucceeds(setDoc(mine, member("kit")));
  await assertSucceeds(setDoc(doc(db, "users/kit/teams/t1"), pointer()));
  // Asking again just writes the pointer again.
  await assertSucceeds(setDoc(doc(db, "users/kit/teams/t1"), pointer()));
  await assertFails(updateDoc(mine, { status: "approved" }));
  await assertFails(getDocs(collection(db, "teams/t1/companies")));
  await assertFails(updateDoc(doc(as("amy"), "teams/t1/members/kit"), { status: "approved" }));

  await assertSucceeds(updateDoc(doc(as("mo"), "teams/t1/members/kit"), { status: "approved" }));
  await assertSucceeds(getDocs(collection(db, "teams/t1/companies")));
  // Only mods may list people who are waiting or turned off.
  await assertFails(getDocs(collection(db, "teams/t1/members")));
  await assertSucceeds(getDocs(query(collection(db, "teams/t1/members"), where("status", "==", "approved"))));
  await assertSucceeds(getDoc(doc(db, "teams/t1/members/mo")));
});

test("a waiting person sees only the team name and their own record, and may cancel", async () => {
  const db = as("pat");
  await assertSucceeds(getDoc(doc(db, "teams/t1")));
  await assertSucceeds(getDoc(doc(db, "teams/t1/members/pat")));
  await assertShutOut(db, "pat");
  await assertFails(updateDoc(doc(db, "teams/t1/members/pat"), { status: "approved" }));
  await assertFails(updateDoc(doc(db, "teams/t1/members/pat"), { role: "mod" }));
  await assertSucceeds(leaveTeam(db, "pat", "t1"));
});

test("a person turned off sees nothing and cannot reset their record", async () => {
  const db = as("dee");
  const mine = doc(db, "teams/t1/members/dee");
  await assertSucceeds(getDoc(doc(db, "teams/t1")));
  await assertSucceeds(getDoc(mine));
  await assertShutOut(db, "dee");

  await assertFails(deleteDoc(mine));
  await assertFails(leaveTeam(db, "dee", "t1"));
  await assertFails(setDoc(mine, member("dee")));
  await assertFails(updateDoc(mine, { status: "pending" }));
  const batch = writeBatch(db);
  batch.delete(mine);
  batch.set(mine, member("dee"));
  await assertFails(batch.commit());

  // They can still manage their own list.
  await assertSucceeds(setDoc(doc(db, "users/dee/teams/t1"), pointer()));
  await assertSucceeds(deleteDoc(doc(db, "users/dee/teams/t1")));
});

test("members can leave; someone already removed only tidies their list", async () => {
  await assertSucceeds(leaveTeam(as("amy"), "amy", "t1"));
  await assertFails(getDocs(collection(as("amy"), "teams/t1/companies")));

  await assertSucceeds(deleteDoc(doc(as("mo"), "teams/t1/members/ben")));
  const db = as("ben");
  await assertSucceeds(getDoc(doc(db, "teams/t1/members/ben")));
  await assertFails(leaveTeam(db, "ben", "t1"));
  await assertSucceeds(deleteDoc(doc(db, "users/ben/teams/t1")));
  await assertSucceeds(setDoc(doc(db, "teams/t1/members/ben"), member("ben")));
});

test("each person's list of teams is their own", async () => {
  const db = as("amy");
  const mine = doc(db, "users/amy/teams/t1");
  await assertFails(setDoc(mine, { addedAt: new Date(2020, 0, 1) }));
  await assertFails(setDoc(mine, { ...pointer(), role: "mod" }));
  await assertFails(setDoc(mine, {}));
  await assertSucceeds(setDoc(mine, pointer()));
  await assertSucceeds(getDocs(collection(db, "users/amy/teams")));
  for (const other of [as("mo"), as("root"), anon()]) {
    await assertFails(getDoc(doc(other, "users/amy/teams/t1")));
    await assertFails(getDocs(collection(other, "users/amy/teams")));
    await assertFails(setDoc(doc(other, "users/amy/teams/t2"), pointer()));
    await assertFails(deleteDoc(doc(other, "users/amy/teams/t1")));
  }
  // A pointer on its own gives no access.
  await assertSucceeds(setDoc(doc(db, "users/amy/teams/t2"), pointer()));
  await assertFails(getDocs(collection(db, "teams/t2/companies")));
  await assertSucceeds(deleteDoc(mine));
});

// ---- Mods ----------------------------------------------------------------------

test("members cannot manage people", async () => {
  const db = as("amy");
  await assertFails(updateDoc(doc(db, "teams/t1/members/ben"), { role: "mod" }));
  await assertFails(updateDoc(doc(db, "teams/t1/members/pat"), { status: "approved" }));
  await assertFails(updateDoc(doc(db, "teams/t1/members/mo"), { role: "member" }));
  await assertFails(updateDoc(doc(db, "teams/t1/members/amy"), { role: "mod" }));
  await assertFails(deleteDoc(doc(db, "teams/t1/members/ben")));
  await assertFails(deleteDoc(doc(db, "teams/t1/members/mo")));
});

test("mods change only role and status of other people", async () => {
  const ref = doc(as("mo"), "teams/t1/members/amy");
  await assertFails(updateDoc(ref, { name: "Renamed" }));
  await assertFails(updateDoc(ref, { email: "mo@x.test" }));
  await assertFails(updateDoc(ref, { joinedAt: serverTimestamp() }));
  await assertFails(updateDoc(ref, { role: "owner" }));
  await assertFails(updateDoc(ref, { status: "banned" }));
  await assertFails(updateDoc(ref, { extra: 1 }));
  await assertSucceeds(updateDoc(ref, { status: "disabled" }));
  await assertSucceeds(updateDoc(ref, { status: "approved" }));
  await assertSucceeds(deleteDoc(doc(as("mo"), "teams/t1/members/pat")));
});

test("a mod cannot change or delete their own record", async () => {
  const db = as("mo");
  const mine = doc(db, "teams/t1/members/mo");
  await assertFails(updateDoc(mine, { role: "member" }));
  await assertFails(updateDoc(mine, { status: "disabled" }));
  await assertFails(setDoc(mine, member("mo")));
  await assertFails(deleteDoc(mine));
  await assertFails(leaveTeam(db, "mo", "t1"));
  const batch = writeBatch(db);
  batch.update(doc(db, "teams/t1/members/amy"), { role: "mod" });
  batch.delete(mine);
  await assertFails(batch.commit());
});

test("mods can promote, demote and remove each other", async () => {
  const mo = as("mo");
  const amy = as("amy");
  await assertSucceeds(updateDoc(doc(mo, "teams/t1/members/amy"), { role: "mod" }));
  await assertSucceeds(updateDoc(doc(amy, "teams/t1/members/mo"), { role: "member" }));
  await assertFails(updateDoc(doc(mo, "teams/t1/members/amy"), { role: "member" }));
  await assertFails(updateDoc(doc(mo, "teams/t1/members/pat"), { status: "approved" }));
  await assertSucceeds(updateDoc(doc(amy, "teams/t1/members/mo"), { role: "mod" }));
  await assertSucceeds(updateDoc(doc(mo, "teams/t1/members/amy"), { status: "disabled" }));
  // A mod who is turned off has no powers and cannot delete the record.
  await assertFails(updateDoc(doc(amy, "teams/t1/members/mo"), { role: "member" }));
  await assertFails(deleteDoc(doc(amy, "teams/t1/members/amy")));
  await assertSucceeds(deleteDoc(doc(mo, "teams/t1/members/amy")));
});

// ---- Cross-team isolation ------------------------------------------------------

test("another team's mod, a stranger and a site admin cannot touch a team", async () => {
  for (const uid of ["zed", "yan", "kit", "root"]) await assertShutOut(as(uid), uid);
});

test("a member of one team cannot reach another, or query across teams", async () => {
  const db = as("amy");
  await assertFails(getDocs(collection(db, "teams/t2/companies")));
  await assertFails(getDoc(doc(db, "teams/t2/members/zed")));
  await assertFails(setDoc(doc(db, "teams/t2/companies/new"), company("amy")));
  await assertFails(getDocs(collectionGroup(db, "companies")));
  await assertFails(getDocs(collectionGroup(db, "members")));
  await assertFails(getDocs(collectionGroup(db, "awards")));
  // One batch cannot mix a permitted team with a forbidden one.
  const batch = writeBatch(db);
  batch.set(doc(db, "teams/t1/companies/new"), company("amy"));
  batch.set(doc(db, "teams/t2/companies/new"), company("amy"));
  await assertFails(batch.commit());
});

// ---- Groups --------------------------------------------------------------------

test("members read groups; only mods manage them", async () => {
  const amy = as("amy");
  await assertSucceeds(getDocs(query(collection(amy, "teams/t1/groups"), orderBy("name"))));
  await assertFails(addDoc(collection(amy, "teams/t1/groups"), group()));
  await assertFails(updateDoc(doc(amy, "teams/t1/groups/g1"), { memberIds: arrayUnion("amy") }));
  await assertFails(deleteDoc(doc(amy, "teams/t1/groups/g1")));

  const mo = as("mo");
  const ref = doc(mo, "teams/t1/groups/g2");
  await assertFails(setDoc(ref, group({ name: "" })));
  await assertFails(setDoc(ref, group({ name: "x".repeat(61) })));
  await assertFails(setDoc(ref, group({ memberIds: ["amy"] })));
  await assertFails(setDoc(ref, group({ memberIds: "amy" })));
  await assertFails(setDoc(ref, group({ createdAt: new Date(2020, 0, 1) })));
  await assertFails(setDoc(ref, group({ access: "all" })));
  await assertSucceeds(setDoc(ref, group()));
  await assertSucceeds(updateDoc(ref, { name: "Business" }));
  await assertSucceeds(updateDoc(ref, { memberIds: arrayUnion("amy") }));
  await assertSucceeds(updateDoc(ref, { memberIds: arrayRemove("amy") }));
  await assertFails(updateDoc(ref, { name: "" }));
  await assertFails(updateDoc(ref, { createdAt: serverTimestamp() }));
  await assertFails(updateDoc(ref, { extra: 1 }));
  await assertFails(updateDoc(ref, { memberIds: Array.from({ length: 201 }, (_, i) => `u${i}`) }));
  await assertSucceeds(deleteDoc(ref));
});

// ---- Companies, history and money ---------------------------------------------

test("company fields are checked and only mods delete", async () => {
  const db = as("amy");
  const ref = doc(db, "teams/t1/companies/new");
  await assertFails(setDoc(ref, company("amy", { name: "" })));
  await assertFails(setDoc(ref, company("amy", { status: "bogus" })));
  await assertFails(setDoc(ref, company("amy", { extra: 1 })));
  await assertFails(setDoc(ref, company("ben")));
  await assertFails(setDoc(ref, company("amy", { claimedBy: "ben", claimedByName: "ben" })));
  await assertFails(setDoc(ref, company("amy", { claimedBy: "amy", claimedByName: "ben" })));
  await assertFails(setDoc(ref, company("amy", { claimedByName: "ben" })));
  await assertSucceeds(setDoc(ref, company("amy", { claimedBy: "amy", claimedByName: "amy" })));
  await assertSucceeds(getDocs(query(collection(db, "teams/t1/companies"), orderBy("name"))));
  await assertFails(updateDoc(ref, change("amy", { createdBy: "ben" })));
  await assertFails(deleteDoc(ref));
  await assertSucceeds(deleteDoc(doc(as("mo"), "teams/t1/companies/new")));
});

test("claims cannot be taken from someone else or signed with another name", async () => {
  const amy = doc(as("amy"), "teams/t1/companies/c1");
  const ben = doc(as("ben"), "teams/t1/companies/c1");
  await assertFails(updateDoc(amy, change("amy", { claimedBy: "ben", claimedByName: "ben" })));
  await assertFails(updateDoc(amy, change("amy", { claimedBy: "amy", claimedByName: "mo" })));
  await assertSucceeds(updateDoc(amy, change("amy", { claimedBy: "amy", claimedByName: "amy" })));
  await assertFails(updateDoc(amy, change("amy", { claimedByName: "mo" })));
  await assertFails(updateDoc(ben, change("ben", { claimedBy: "ben", claimedByName: "ben" })));
  await assertFails(updateDoc(ben, change("ben", { claimedBy: "", claimedByName: "" })));
  await assertSucceeds(updateDoc(ben, change("ben", { notes: "called" })));
  await assertSucceeds(updateDoc(doc(as("mo"), "teams/t1/companies/c1"), change("mo", { claimedBy: "", claimedByName: "" })));
});

test("contact history is append-only and carries the writer's name", async () => {
  const db = as("amy");
  const entry = doc(db, "teams/t1/companies/c1/outreach/new");
  await assertFails(setDoc(entry, outreach("amy", { recordedByName: "mo" })));
  await assertFails(setDoc(entry, outreach("amy", { recordedBy: "mo" })));
  await assertFails(setDoc(entry, outreach("amy", { occurredOn: "" })));
  const batch = writeBatch(db);
  batch.set(entry, outreach("amy"));
  batch.update(doc(db, "teams/t1/companies/c1"), change("amy", { status: "contacted" }));
  await assertSucceeds(batch.commit());
  await assertSucceeds(getDocs(query(collection(db, "teams/t1/companies/c1/outreach"), orderBy("occurredOn", "desc"))));
  await assertFails(updateDoc(entry, { note: "rewritten" }));
  await assertFails(setDoc(entry, outreach("amy")));
  await assertFails(deleteDoc(entry));
  await assertSucceeds(deleteDoc(doc(as("mo"), "teams/t1/companies/c1/outreach/new")));
});

test("payments need a commitment and members cannot remove them", async () => {
  const db = as("amy");
  const ref = doc(db, "teams/t1/awards/new");
  await assertFails(setDoc(ref, award("amy", { pledgedCents: -1 })));
  await assertFails(setDoc(ref, award("amy", { payments: [payment] })));
  await assertSucceeds(setDoc(ref, award("amy")));
  await assertFails(updateDoc(ref, change("amy", { payments: arrayUnion(payment) })));
  await assertSucceeds(updateDoc(ref, change("amy", { stage: "committed" })));
  await assertSucceeds(updateDoc(ref, change("amy", { payments: arrayUnion(payment) })));
  await assertFails(updateDoc(ref, change("amy", { payments: [] })));
  await assertFails(updateDoc(ref, change("amy", { stage: "declined" })));
  const mods = doc(as("mo"), "teams/t1/awards/new");
  await assertFails(deleteDoc(mods));
  await assertSucceeds(updateDoc(mods, change("mo", { payments: [] })));
  await assertFails(deleteDoc(ref));
  await assertSucceeds(deleteDoc(mods));
});

// A batch this size only passes if the repeated member lookup counts once.
test("a large import batch is accepted, and cannot rewrite history", async () => {
  const db = as("mo");
  const batch = writeBatch(db);
  batch.set(doc(db, "teams/t1/companies/imported"), company("mo", { name: "Imported", status: "sponsored" }));
  for (let i = 0; i < 200; i++) {
    batch.set(doc(db, `teams/t1/companies/imported/outreach/import-${i}`), outreach("mo", { channel: "other" }));
  }
  for (let i = 0; i < 100; i++) {
    batch.set(doc(db, `teams/t1/awards/imported-${i}`), award("mo", {
      companyId: "imported", companyName: "Imported", stage: "committed",
      payments: [{ amountCents: 500, receivedOn: "", method: "Imported", key: `k${i}` }],
    }));
  }
  await assertSucceeds(batch.commit());

  // A second import fills blanks on a company that is already there.
  const again = writeBatch(db);
  again.update(doc(db, "teams/t1/companies/imported"), change("mo", { notes: "more" }));
  again.set(doc(db, "teams/t1/companies/imported/outreach/import-new"), outreach("mo", { channel: "other" }));
  await assertSucceeds(again.commit());
  await assertFails(setDoc(doc(db, "teams/t1/companies/imported/outreach/import-0"), outreach("mo")));
});

test("payments must be well formed and cannot be faked", async () => {
  const db = as("amy");
  const ref = doc(db, "teams/t1/awards/bad");
  const good = { amountCents: 500, receivedOn: "2026-12-01", method: "Check", key: "k1" };
  await assertSucceeds(setDoc(ref, award("amy", { stage: "committed", payments: [good] })));
  for (const bad of [null, { ...good, key: "k2", amountCents: -500 }, { ...good, key: "k3", amountCents: "5" }, { ...good, key: "k4", method: {} }]) {
    await assertFails(updateDoc(ref, change("amy", { payments: arrayUnion(bad) })));
  }
  await assertFails(updateDoc(ref, change("amy", { payments: [good, good] .concat([good]) })));
  await assertFails(updateDoc(ref, change("amy", { payments: [] })));
  await assertSucceeds(updateDoc(ref, change("amy", { payments: arrayUnion({ ...good, key: "k5" }) })));
});

test("nobody can put another person's name on a claim", async () => {
  const ref = doc(as("mo"), "teams/t1/companies/claim");
  await assertSucceeds(setDoc(ref, company("mo")));
  await assertFails(updateDoc(ref, change("mo", { claimedBy: "ben", claimedByName: "ben" })));
});

test("submissions carry only the form's fields", async () => {
  const grant = { title: "T", organization: "O", description: "D", applicationUrl: "https://x.test/a", sourceUrl: "https://x.test/a" };
  const body = (g: object) => ({ grant: { ...grant, ...g }, status: "pending", submittedBy: "kit", createdAt: serverTimestamp() });
  await assertFails(addDoc(collection(as("kit"), "submissions"), body({ extra: 1 })));
  await assertFails(addDoc(collection(as("kit"), "submissions"), body({ doNotPayRegistrationFirst: true })));
  await assertFails(setDoc(doc(as("kit"), "submissions", "bad id"), body({})));
});

// ---- Site admins and submissions ----------------------------------------------

test("site admin records can only be checked by their owner", async () => {
  await assertSucceeds(getDoc(doc(as("root"), "admins/root")));
  await assertSucceeds(getDoc(doc(as("kit"), "admins/kit")));
  await assertSucceeds(getDoc(doc(unverified("kit"), "admins/kit")));
  await assertFails(getDoc(doc(as("kit"), "admins/root")));
  await assertFails(getDoc(doc(anon(), "admins/root")));
  await assertFails(getDocs(collection(as("root"), "admins")));
  await assertFails(setDoc(doc(as("kit"), "admins/kit"), { since: serverTimestamp() }));
  await assertFails(setDoc(doc(as("root"), "admins/kit"), { since: serverTimestamp() }));
  await assertFails(deleteDoc(doc(as("root"), "admins/root")));
});

test("the old single-tenant paths are closed", async () => {
  const db = as("mo");
  await assertFails(getDoc(doc(db, "users/mo")));
  await assertFails(setDoc(doc(db, "users/mo"), { role: "admin" }));
  await assertFails(getDocs(collection(db, "users")));
  await assertFails(getDocs(collection(db, "companies")));
  await assertFails(setDoc(doc(db, "companies/c9"), company("mo")));
  await assertFails(getDocs(collection(db, "awards")));
});

test("submissions stay private until a site admin approves them", async () => {
  const grant = { title: "T", organization: "O", description: "D", applicationUrl: "https://x.test/a", sourceUrl: "https://x.test/a" };
  const body = (extra: object = {}, g: object = {}) => ({ grant: { ...grant, ...g }, status: "pending", submittedBy: "kit", createdAt: serverTimestamp(), ...extra });
  await assertFails(addDoc(collection(anon(), "submissions"), body()));
  await assertFails(addDoc(collection(unverified("kit"), "submissions"), body()));
  await assertFails(addDoc(collection(as("kit"), "submissions"), body({ status: "approved" })));
  await assertFails(addDoc(collection(as("kit"), "submissions"), body({}, { applicationUrl: "javascript:alert(1)" })));
  await assertSucceeds(setDoc(doc(as("kit"), "submissions/s1"), body()));
  await assertSucceeds(getDoc(doc(as("kit"), "submissions/s1")));
  await assertFails(getDoc(doc(anon(), "submissions/s1")));
  await assertFails(getDoc(doc(as("amy"), "submissions/s1")));
  await assertFails(updateDoc(doc(as("kit"), "submissions/s1"), { status: "approved" }));
  // Being a team mod does not make someone a site admin.
  await assertFails(updateDoc(doc(as("mo"), "submissions/s1"), { status: "approved" }));
  await assertFails(deleteDoc(doc(as("mo"), "submissions/s1")));
  const pending = (db: Db) => getDocs(query(collection(db, "submissions"), where("status", "==", "pending")));
  await assertFails(pending(as("mo")));
  await assertFails(pending(unverified("root")));
  await assertFails(updateDoc(doc(unverified("root"), "submissions/s1"), { status: "approved" }));
  await assertFails(updateDoc(doc(as("root"), "submissions/s1"), { status: "approved", grant: {} }));
  await assertSucceeds(pending(as("root")));
  await assertSucceeds(updateDoc(doc(as("root"), "submissions/s1"), { status: "approved" }));
  await assertSucceeds(getDocs(query(collection(anon(), "submissions"), where("status", "==", "approved"))));
  await assertSucceeds(deleteDoc(doc(as("root"), "submissions/s1")));
});
