/** Runs inside `npm run test:rules` (Firestore emulator; needs Java). */
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import {
  addDoc, arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from "firebase/firestore";

let env: RulesTestEnvironment;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-grants",
    firestore: { rules: readFileSync(new URL("../../firestore.rules", import.meta.url), "utf8") },
  });
});
after(() => env.cleanup());

const member = (role: string, status: string) => ({ name: role, email: `${role}@x.test`, role, status });

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "users/boss"), member("admin", "approved"));
    await setDoc(doc(db, "users/amy"), member("member", "approved"));
    await setDoc(doc(db, "users/ben"), member("member", "approved"));
    await setDoc(doc(db, "users/new"), member("member", "pending"));
    await setDoc(doc(db, "users/gone"), member("admin", "disabled"));
  });
});

const as = (uid: string) => env.authenticatedContext(uid, { email: `${uid}@x.test` }).firestore();
const anon = () => env.unauthenticatedContext().firestore();

const company = (uid: string, extra: object = {}) => ({
  name: "Acme", website: "", contactName: "", contactEmail: "", contactPhone: "", notes: "",
  status: "planned", followUpOn: "", claimedBy: "", claimedByName: "",
  createdBy: uid, createdAt: serverTimestamp(), updatedBy: uid, updatedAt: serverTimestamp(), ...extra,
});
const change = (uid: string, extra: object) => ({ ...extra, updatedBy: uid, updatedAt: serverTimestamp() });
const award = (uid: string, extra: object = {}) => ({
  companyId: "c1", companyName: "Acme", kind: "sponsorship", title: "", season: "", stage: "proposed",
  pledgedCents: 100, inKind: "", applyBy: "", reportDue: "", notes: "", payments: [],
  createdBy: uid, createdAt: serverTimestamp(), updatedBy: uid, updatedAt: serverTimestamp(), ...extra,
});

test("new people can only join as pending members", async () => {
  const join = (extra: object) => ({ name: "Kit", email: "kit@x.test", role: "member", status: "pending", createdAt: serverTimestamp(), ...extra });
  await assertFails(setDoc(doc(as("kit"), "users/kit"), join({ role: "admin" })));
  await assertFails(setDoc(doc(as("kit"), "users/kit"), join({ status: "approved" })));
  await assertFails(setDoc(doc(as("kit"), "users/kit"), join({ email: "boss@x.test" })));
  await assertSucceeds(setDoc(doc(as("kit"), "users/kit"), join({})));
});

test("only admins approve, and never themselves", async () => {
  await assertFails(updateDoc(doc(as("new"), "users/new"), { status: "approved" }));
  await assertFails(updateDoc(doc(as("amy"), "users/new"), { status: "approved" }));
  await assertFails(updateDoc(doc(as("gone"), "users/new"), { status: "approved" }));
  await assertFails(updateDoc(doc(as("boss"), "users/boss"), { status: "disabled" }));
  await assertFails(updateDoc(doc(as("boss"), "users/new"), { email: "other@x.test" }));
  await assertSucceeds(updateDoc(doc(as("boss"), "users/new"), { status: "approved" }));
});

test("outsiders cannot read or write tracker data", async () => {
  await assertSucceeds(setDoc(doc(as("amy"), "companies/c1"), company("amy")));
  for (const db of [anon(), as("new"), as("gone"), as("stranger")]) {
    await assertFails(getDoc(doc(db, "companies/c1")));
    await assertFails(getDocs(collection(db, "awards")));
    await assertFails(setDoc(doc(db, "companies/c2"), company("stranger")));
  }
  await assertFails(getDocs(collection(anon(), "users")));
});

test("company fields are checked", async () => {
  const db = as("amy");
  await assertFails(setDoc(doc(db, "companies/c1"), company("amy", { name: "" })));
  await assertFails(setDoc(doc(db, "companies/c1"), company("amy", { status: "bogus" })));
  await assertFails(setDoc(doc(db, "companies/c1"), company("amy", { extra: 1 })));
  await assertFails(setDoc(doc(db, "companies/c1"), company("ben")));
  await assertSucceeds(setDoc(doc(db, "companies/c1"), company("amy")));
  await assertFails(updateDoc(doc(db, "companies/c1"), change("amy", { createdBy: "ben" })));
  await assertFails(deleteDoc(doc(db, "companies/c1")));
  await assertSucceeds(deleteDoc(doc(as("boss"), "companies/c1")));
});

test("claims cannot be taken from someone else", async () => {
  await setDoc(doc(as("amy"), "companies/c1"), company("amy"));
  await assertFails(updateDoc(doc(as("amy"), "companies/c1"), change("amy", { claimedBy: "ben", claimedByName: "Ben" })));
  await assertSucceeds(updateDoc(doc(as("amy"), "companies/c1"), change("amy", { claimedBy: "amy", claimedByName: "Amy" })));
  await assertFails(updateDoc(doc(as("ben"), "companies/c1"), change("ben", { claimedBy: "ben", claimedByName: "Ben" })));
  await assertFails(updateDoc(doc(as("ben"), "companies/c1"), change("ben", { claimedBy: "", claimedByName: "" })));
  await assertSucceeds(updateDoc(doc(as("ben"), "companies/c1"), change("ben", { notes: "called" })));
  await assertSucceeds(updateDoc(doc(as("boss"), "companies/c1"), change("boss", { claimedBy: "", claimedByName: "" })));
});

test("contact history is append-only", async () => {
  await setDoc(doc(as("amy"), "companies/c1"), company("amy"));
  const db = as("amy");
  const entry = doc(db, "companies/c1/outreach/o1");
  const batch = writeBatch(db);
  batch.set(entry, { occurredOn: "2026-12-01", channel: "email", status: "contacted", note: "hi", recordedBy: "amy", recordedByName: "Amy", createdAt: serverTimestamp() });
  batch.update(doc(db, "companies/c1"), change("amy", { status: "contacted" }));
  await assertSucceeds(batch.commit());
  await assertFails(updateDoc(entry, { note: "rewritten" }));
  await assertFails(deleteDoc(entry));
  await assertSucceeds(deleteDoc(doc(as("boss"), "companies/c1/outreach/o1")));
});

test("payments need a commitment and members cannot remove them", async () => {
  const db = as("amy");
  const ref = doc(db, "awards/a1");
  const pay = { amountCents: 50, receivedOn: "2026-12-01", method: "Check", key: "k1" };
  await assertFails(setDoc(ref, award("amy", { pledgedCents: -1 })));
  await assertFails(setDoc(ref, award("amy", { stage: "committed", payments: [pay] })));
  await assertSucceeds(setDoc(ref, award("amy")));
  await assertFails(updateDoc(ref, change("amy", { payments: arrayUnion(pay) })));
  await assertSucceeds(updateDoc(ref, change("amy", { stage: "committed" })));
  await assertSucceeds(updateDoc(ref, change("amy", { payments: arrayUnion(pay) })));
  await assertFails(updateDoc(ref, change("amy", { payments: [] })));
  await assertFails(updateDoc(ref, change("amy", { stage: "declined" })));
  await assertFails(deleteDoc(doc(as("boss"), "awards/a1")));
  await assertSucceeds(updateDoc(doc(as("boss"), "awards/a1"), change("boss", { payments: [] })));
  await assertSucceeds(deleteDoc(doc(as("boss"), "awards/a1")));
});

test("submissions stay private until an admin approves them", async () => {
  const grant = { title: "T", organization: "O", description: "D", applicationUrl: "https://x.test/a", sourceUrl: "https://x.test/a" };
  const body = (extra: object = {}, g: object = {}) => ({ grant: { ...grant, ...g }, status: "pending", submittedBy: "kit", createdAt: serverTimestamp(), ...extra });
  await assertFails(addDoc(collection(anon(), "submissions"), body()));
  await assertFails(addDoc(collection(as("kit"), "submissions"), body({ status: "approved" })));
  await assertFails(addDoc(collection(as("kit"), "submissions"), body({}, { applicationUrl: "javascript:alert(1)" })));
  await assertSucceeds(setDoc(doc(as("kit"), "submissions/s1"), body()));
  await assertFails(getDoc(doc(anon(), "submissions/s1")));
  await assertFails(getDoc(doc(as("amy"), "submissions/s1")));
  await assertFails(updateDoc(doc(as("kit"), "submissions/s1"), { status: "approved" }));
  await assertFails(updateDoc(doc(as("boss"), "submissions/s1"), { status: "approved", grant: {} }));
  await assertSucceeds(getDocs(query(collection(as("boss"), "submissions"), where("status", "==", "pending"))));
  await assertSucceeds(updateDoc(doc(as("boss"), "submissions/s1"), { status: "approved" }));
  await assertSucceeds(getDocs(query(collection(anon(), "submissions"), where("status", "==", "approved"))));
});
