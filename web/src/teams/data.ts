/**
 * Reading and writing teams. Layout:
 *   teams/{teamId}                  name; the id doubles as the join code
 *   teams/{teamId}/members/{uid}    role and status
 *   teams/{teamId}/groups/{id}      named sets of members
 *   users/{uid}/teams/{teamId}      each person's own list of teams to show
 */
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../firebase";
import type { Account } from "../session";
import { groupName, memberSchema, teamName, teamSchema, type Team, type TeamMember } from "./schemas";

const teamRef = (teamId: string) => doc(db(), "teams", teamId);
const memberRef = (teamId: string, uid: string) => doc(db(), "teams", teamId, "members", uid);
const pointerRef = (uid: string, teamId: string) => doc(db(), "users", uid, "teams", teamId);
const groupRef = (teamId: string, groupId: string) => doc(db(), "teams", teamId, "groups", groupId);

export interface MyTeam {
  teamId: string;
  /** undefined while loading; null when the team cannot be found. */
  team: Team | null | undefined;
  /** undefined while loading; null when this person has been removed or turned down. */
  member: TeamMember | null | undefined;
}

/** The signed-in person's teams, live. `teams` is null until the first answer arrives. */
export function useMyTeams(uid: string): { teams: MyTeam[] | null; error: string } {
  const [ids, setIds] = useState<string[] | null>(null);
  const [details, setDetails] = useState<Record<string, Omit<MyTeam, "teamId">>>({});
  const [error, setError] = useState("");

  useEffect(
    () =>
      onSnapshot(
        collection(db(), "users", uid, "teams"),
        (snap) => setIds(snap.docs.map((d) => d.id)),
        (e) => setError(e.message),
      ),
    [uid],
  );

  const key = ids?.join(",") ?? "";
  useEffect(() => {
    // Forget teams that left the list, so a team added back does not flash its old status.
    const listed = new Set(key.split(","));
    setDetails((all) => Object.fromEntries(Object.entries(all).filter(([teamId]) => listed.has(teamId))));
    const patch = (teamId: string, part: Partial<MyTeam>) =>
      setDetails((all) => ({ ...all, [teamId]: { ...(all[teamId] ?? { team: undefined, member: undefined }), ...part } }));
    const stops = key.split(",").filter(Boolean).flatMap((teamId) => [
      onSnapshot(
        teamRef(teamId),
        (snap) => {
          const parsed = teamSchema.safeParse(snap.data());
          patch(teamId, { team: parsed.success ? { ...parsed.data, id: teamId } : null });
        },
        () => patch(teamId, { team: null }),
      ),
      onSnapshot(
        memberRef(teamId, uid),
        (snap) => {
          const parsed = memberSchema.safeParse(snap.data());
          patch(teamId, { member: parsed.success ? parsed.data : null });
        },
        () => patch(teamId, { member: null }),
      ),
    ]);
    return () => stops.forEach((stop) => stop());
  }, [key, uid]);

  const teams = ids?.map((teamId) => ({ teamId, team: details[teamId]?.team, member: details[teamId]?.member })) ?? null;
  return { teams, error };
}

const person = (account: Account) => ({ name: account.name, email: account.email });

/** The creator becomes the first mod. */
export async function createTeam(account: Account, name: string): Promise<string> {
  const ref = doc(collection(db(), "teams"));
  const batch = writeBatch(db());
  batch.set(ref, { name: teamName.parse(name), createdBy: account.uid, createdAt: serverTimestamp() });
  batch.set(memberRef(ref.id, account.uid), { ...person(account), role: "mod", status: "approved", joinedAt: serverTimestamp() });
  batch.set(pointerRef(account.uid, ref.id), { addedAt: serverTimestamp() });
  await batch.commit();
  return ref.id;
}

export async function findTeam(teamId: string): Promise<Team | null> {
  const parsed = teamSchema.safeParse((await getDoc(teamRef(teamId))).data());
  return parsed.success ? { ...parsed.data, id: teamId } : null;
}

/** Asks to join; a mod has to approve. Someone already on the team just gets it back on their list. */
export async function requestToJoin(account: Account, teamId: string): Promise<void> {
  if (!(await getDoc(memberRef(teamId, account.uid))).exists()) {
    await setDoc(memberRef(teamId, account.uid), { ...person(account), role: "member", status: "pending", joinedAt: serverTimestamp() });
  }
  await setDoc(pointerRef(account.uid, teamId), { addedAt: serverTimestamp() });
}

/** Leaves (or cancels a request). Mods cannot: another mod has to make them a member first. */
export async function leaveTeam(uid: string, teamId: string): Promise<void> {
  const batch = writeBatch(db());
  batch.delete(memberRef(teamId, uid));
  batch.delete(pointerRef(uid, teamId));
  await batch.commit();
}

/** Only takes the team off this person's own list. */
export const forgetTeam = (uid: string, teamId: string) => deleteDoc(pointerRef(uid, teamId));

export const renameTeam = (teamId: string, name: string) => updateDoc(teamRef(teamId), { name: teamName.parse(name) });

/** Mods only, and never on their own record, so every team always keeps a mod. */
export const setMember = (teamId: string, uid: string, patch: Partial<Pick<TeamMember, "role" | "status">>) =>
  updateDoc(memberRef(teamId, uid), patch);
export const removeMember = (teamId: string, uid: string) => deleteDoc(memberRef(teamId, uid));

export const createGroup = (teamId: string, name: string) =>
  addDoc(collection(db(), "teams", teamId, "groups"), { name: groupName.parse(name), memberIds: [], createdAt: serverTimestamp() });
export const renameGroup = (teamId: string, groupId: string, name: string) =>
  updateDoc(groupRef(teamId, groupId), { name: groupName.parse(name) });
export const deleteGroup = (teamId: string, groupId: string) => deleteDoc(groupRef(teamId, groupId));
export const setInGroup = (teamId: string, groupId: string, uid: string, inGroup: boolean) =>
  updateDoc(groupRef(teamId, groupId), { memberIds: inGroup ? arrayUnion(uid) : arrayRemove(uid) });
