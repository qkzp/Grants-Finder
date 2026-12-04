/** Firestore side of the import: load what is there, then write one batch per company. */
import { collection, doc, getDocs, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "../firebase";
import { inTeam, type Me } from "./data";
import type { Existing, PlannedCompany } from "./import-plan";
import { companyInput, outreachInput, type Award, type Company } from "./schemas";

export interface Counts {
  added: number;
  updated: number;
  unchanged: number;
  history: number;
  money: number;
}

export async function loadExisting(me: Me): Promise<Existing> {
  const [companies, awards] = await Promise.all([
    getDocs(collection(db(), inTeam(me, "companies"))),
    getDocs(collection(db(), inTeam(me, "awards"))),
  ]);
  return {
    companies: companies.docs.map((d) => ({ ...d.data(), id: d.id }) as Company),
    awards: awards.docs.map((d) => ({ ...d.data(), id: d.id }) as Award),
  };
}

export async function saveImport(me: Me, planned: PlannedCompany[], progress: (done: number) => void): Promise<Counts> {
  const counts: Counts = { added: 0, updated: 0, unchanged: 0, history: 0, money: 0 };
  const stamp = { updatedBy: me.uid, updatedAt: serverTimestamp() };
  const created = { createdBy: me.uid, createdAt: serverTimestamp(), ...stamp };

  for (const [i, item] of planned.entries()) {
    const ref = item.existingId ? doc(db(), inTeam(me, "companies", item.existingId)) : doc(collection(db(), inTeam(me, "companies")));
    // History entries cannot be rewritten, so leave out the ones an earlier import added.
    const had = item.existingId && item.outreach.length
      ? new Set((await getDocs(collection(db(), inTeam(me, "companies", ref.id, "outreach")))).docs.map((d) => d.id))
      : new Set<string>();
    const history = item.outreach.filter((o) => !had.has(o.id));
    const fields = Object.keys(item.fields).length > 0;
    if (item.existingId && !fields && !history.length && !item.awards.length) {
      counts.unchanged++;
      progress(i + 1);
      continue;
    }

    const batch = writeBatch(db());
    if (!item.existingId) batch.set(ref, { ...companyInput.parse(item.fields), claimedBy: "", claimedByName: "", ...created });
    else if (fields) batch.update(ref, { ...companyInput.partial().parse(item.fields), ...stamp });
    for (const { id, entry } of history) {
      batch.set(doc(db(), inTeam(me, "companies", ref.id, "outreach", id)), {
        ...outreachInput.parse(entry),
        recordedBy: me.uid,
        recordedByName: me.name,
        createdAt: serverTimestamp(),
      });
    }
    for (const { receivedCents, ...award } of item.awards) {
      batch.set(doc(collection(db(), inTeam(me, "awards"))), {
        ...award,
        companyId: ref.id,
        companyName: item.name,
        // The spreadsheet has no payment date, so none is made up.
        payments: receivedCents > 0 ? [{ amountCents: receivedCents, receivedOn: "", method: "Imported", key: crypto.randomUUID() }] : [],
        ...created,
      });
    }
    try {
      await batch.commit();
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Unknown error";
      throw new Error(`Stopped at ${item.name} after ${i} of ${planned.length} companies: ${reason}. Running the import again is safe.`);
    }
    counts[item.existingId ? "updated" : "added"]++;
    counts.history += history.length;
    counts.money += item.awards.length;
    progress(i + 1);
  }
  return counts;
}
