import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type DocumentData,
  type QueryConstraint,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  awardInput,
  companyInput,
  outreachInput,
  paymentInput,
  type AwardInput,
  type CompanyInput,
  type OutreachInput,
  type Payment,
} from "./schemas";

export interface Me {
  uid: string;
  name: string;
  isAdmin: boolean;
}

/** Live collection. `rows` is null until the first answer arrives. */
export function useRows<T>(path: string, sort?: { field: string; direction?: "asc" | "desc" }) {
  const [rows, setRows] = useState<(T & { id: string })[] | null>(null);
  const [error, setError] = useState("");
  const field = sort?.field;
  const direction = sort?.direction;
  useEffect(() => {
    setRows(null);
    setError("");
    const constraints: QueryConstraint[] = field ? [orderBy(field, direction)] : [];
    return onSnapshot(
      query(collection(db(), path), ...constraints),
      (snap) => setRows(snap.docs.map((d) => ({ ...(d.data() as DocumentData), id: d.id }) as T & { id: string })),
      (e) => setError(e.message),
    );
  }, [path, field, direction]);
  return { rows, error };
}

const stamp = (me: Me) => ({ updatedBy: me.uid, updatedAt: serverTimestamp() });
const created = (me: Me) => ({ createdBy: me.uid, createdAt: serverTimestamp(), ...stamp(me) });

export async function addCompany(me: Me, input: CompanyInput, claim: boolean): Promise<string> {
  const ref = await addDoc(collection(db(), "companies"), {
    ...companyInput.parse(input),
    claimedBy: claim ? me.uid : "",
    claimedByName: claim ? me.name : "",
    ...created(me),
  });
  return ref.id;
}

export async function saveCompany(me: Me, id: string, input: CompanyInput): Promise<void> {
  await updateDoc(doc(db(), "companies", id), { ...companyInput.parse(input), ...stamp(me) });
}

export async function setClaim(me: Me, id: string, claim: boolean): Promise<void> {
  await updateDoc(doc(db(), "companies", id), {
    claimedBy: claim ? me.uid : "",
    claimedByName: claim ? me.name : "",
    ...stamp(me),
  });
}

/** Records a contact and moves the company to the same status, in one write. */
export async function logOutreach(me: Me, companyId: string, input: OutreachInput): Promise<void> {
  const entry = outreachInput.parse(input);
  const batch = writeBatch(db());
  batch.set(doc(collection(db(), "companies", companyId, "outreach")), {
    ...entry,
    recordedBy: me.uid,
    recordedByName: me.name,
    createdAt: serverTimestamp(),
  });
  batch.update(doc(db(), "companies", companyId), { status: entry.status, ...stamp(me) });
  await batch.commit();
}

export const deleteCompany = (id: string) => deleteDoc(doc(db(), "companies", id));

export async function addAward(me: Me, input: AwardInput): Promise<void> {
  await addDoc(collection(db(), "awards"), { ...awardInput.parse(input), payments: [], ...created(me) });
}

export async function saveAward(me: Me, id: string, input: AwardInput): Promise<void> {
  await updateDoc(doc(db(), "awards", id), { ...awardInput.parse(input), ...stamp(me) });
}

export async function addPayment(me: Me, awardId: string, input: Payment): Promise<void> {
  // The timestamp-free entry would be merged with an identical one, so each gets its own id.
  const payment = { ...paymentInput.parse(input), key: crypto.randomUUID() };
  await updateDoc(doc(db(), "awards", awardId), { payments: arrayUnion(payment), ...stamp(me) });
}

export async function removePayment(me: Me, awardId: string, remaining: Payment[]): Promise<void> {
  await updateDoc(doc(db(), "awards", awardId), { payments: remaining, ...stamp(me) });
}

export const deleteAward = (id: string) => deleteDoc(doc(db(), "awards", id));

export const setMember = (uid: string, patch: { role?: string; status?: string }) =>
  updateDoc(doc(db(), "users", uid), patch);
