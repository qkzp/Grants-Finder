import { todayInNewYork } from "@core/grants/dates";
import { formatDueDate, formatEligibleStates, formatOpenDate } from "@core/grants/format";
import {
  FUNDING_LABELS,
  PROGRAM_LABELS,
  PROGRAM_SHORT_LABELS,
  SORT_LABELS,
  SOURCE_CHANNEL_LABELS,
  STAGE_LABELS,
  STATUS_LABELS,
  stateName,
} from "@core/grants/labels";
import { matchesProfile, matchesSearch, sortGrants } from "@core/grants/match";
import { DEFAULT_QUERY, parseGrantQuery, profileOf, serializeGrantQuery } from "@core/grants/query-params";
import type { GrantDTO, GrantQuery, SeedGrant } from "@core/grants/types";
import { downloadGrantIcs } from "@core/ics";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { db, firebaseReady } from "../firebase";
import type { Session } from "../session";
import { Modal } from "../ui/Modal";
import { fromSubmission, parseSubmission, toGrant } from "./data";
import styles from "./GrantFinder.module.css";
import { Submissions } from "./Submissions";

const PAGE = 25;

// This site is for one school: MOT Charter High School in Middletown, Delaware.
const SCHOOL = { orgType: "PUBLIC_CHARTER_SCHOOL", location: "DE" } as const;
const PROGRAMS = (["FTC", "VEX"] as const).map((p): ["FTC" | "VEX", string] => [p, PROGRAM_LABELS[p]]);
const STAGES = (["ROOKIE", "SECOND_YEAR", "VETERAN"] as const).map(
  (s): ["ROOKIE" | "SECOND_YEAR" | "VETERAN", string] => [s, STAGE_LABELS[s]],
);

/** Every listed grant covers Delaware, so other states are not named. */
const whereText = (states: string[]) =>
  states.includes("NATIONAL") ? formatEligibleStates(states) : states.length === 1 ? "Delaware" : "Delaware and other states";

function Filter<T extends string>(props: {
  label: string;
  value: T | undefined;
  options: [T, string][];
  onChange: (value: T | undefined) => void;
}) {
  return (
    <label>
      {props.label}
      <select value={props.value ?? ""} onChange={(e) => props.onChange((e.target.value || undefined) as T | undefined)}>
        <option value="">Any</option>
        {props.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
}

const entries = <T extends string>(labels: Record<T, string>) => Object.entries(labels) as [T, string][];

export function GrantFinder({ session }: { session: Session }) {
  const [curated, setCurated] = useState<SeedGrant[] | null>(null);
  const [community, setCommunity] = useState<{ id: string; data: unknown }[]>([]);
  const [failed, setFailed] = useState(false);
  const [filters, setFilters] = useState<GrantQuery>(
    () => parseGrantQuery(new URLSearchParams(location.search)).query,
  );
  const [open, setOpen] = useState<GrantDTO | null>(null);
  const [shown, setShown] = useState(PAGE);
  const today = todayInNewYork();

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}grants.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setCurated)
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    if (!firebaseReady) return;
    return onSnapshot(
      query(collection(db(), "submissions"), where("status", "==", "approved")),
      (snap) => setCommunity(snap.docs.map((d) => ({ id: d.id, data: d.data().grant }))),
      () => setCommunity([]), // curated grants still work if this fails
    );
  }, []);

  const all = useMemo(() => {
    const base = (curated ?? []).map((g) => toGrant(g.seedKey, g, today, g.lastVerifiedAt, false));
    for (const c of community) {
      const parsed = parseSubmission(c.data);
      if (parsed) base.push(fromSubmission(c.id, parsed, today));
    }
    return base;
  }, [curated, community, today]);

  const search = useDeferredValue(filters.search);
  const results = useMemo(() => {
    const matched = all.filter(
      (g) =>
        (filters.showClosed || g.status !== "CLOSED") &&
        (!filters.payFirstOnly || g.doNotPayRegistrationFirst) &&
        g.eligiblePrograms.some((p) => p === "FTC" || p === "VEX") &&
        matchesProfile(g, { ...profileOf(filters), ...SCHOOL }) &&
        matchesSearch(g, search, stateName),
    );
    return sortGrants(matched, filters.sort, today);
  }, [all, filters, search, today]);

  function update(patch: Partial<GrantQuery>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    setShown(PAGE);
    const params = serializeGrantQuery(next).toString();
    history.replaceState(null, "", `${location.pathname}${params ? `?${params}` : ""}${location.hash}`);
  }

  return (
    <>
      <h1>Grants your team can use</h1>
      <div className="fields">
        <label className="wide">
          Search
          <input type="search" maxLength={80} value={filters.search ?? ""} placeholder="Sponsor or title"
            onChange={(e) => update({ search: e.target.value || undefined })} />
        </label>
        <Filter label="Program" value={filters.program} options={PROGRAMS} onChange={(program) => update({ program })} />
        <Filter label="Team stage" value={filters.stage} options={STAGES} onChange={(stage) => update({ stage })} />
        <Filter label="Funding" value={filters.funding} options={entries(FUNDING_LABELS)} onChange={(funding) => update({ funding })} />
        <label>
          Sort by
          <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as GrantQuery["sort"] })}>
            {entries(SORT_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="row">
        <label className="check">
          <input type="checkbox" checked={filters.showClosed} onChange={(e) => update({ showClosed: e.target.checked })} />
          Show closed grants
        </label>
        <label className="check">
          <input type="checkbox" checked={filters.payFirstOnly} onChange={(e) => update({ payFirstOnly: e.target.checked })} />
          Only grants lost if you pay FIRST registration first
        </label>
        <button onClick={() => update({ ...DEFAULT_QUERY, search: undefined, program: undefined, stage: undefined, funding: undefined })}>
          Clear filters
        </button>
      </div>

      {failed && <p className="error" role="alert">The grant list could not be loaded. Reload the page to try again.</p>}
      {!curated && !failed && <p className="muted">Loading grants…</p>}
      {curated && <p aria-live="polite"><strong>{results.length}</strong> matching grants</p>}

      <ul className="plain">
        {results.slice(0, shown).map((g) => (
          <li key={g.id} className={styles.item}>
            <div>
              <button className={styles.title} onClick={() => setOpen(g)}>{g.title}</button>
              <div className="muted">{g.organization} · {whereText(g.eligibleStates)}</div>
              {g.doNotPayRegistrationFirst && <div className={styles.warn}>Do not pay FIRST registration yet</div>}
              {g.isCommunitySubmission && <div className="muted">Community submission</div>}
            </div>
            <div className={styles.meta}>
              <strong>{g.amountDisplay}</strong>
              <span className={styles[g.status]}>{STATUS_LABELS[g.status]}</span>
              <span className="muted">{formatDueDate(g)}</span>
            </div>
          </li>
        ))}
      </ul>
      {results.length > shown && <button onClick={() => setShown(shown + PAGE)}>Show more</button>}

      <Submissions session={session} />

      <Modal open={open !== null} onClose={() => setOpen(null)} title={open?.title ?? ""}>
        {open && <Detail grant={open} />}
      </Modal>
    </>
  );
}

function Detail({ grant: g }: { grant: GrantDTO }) {
  const list = (title: string, items: string[]) =>
    items.length > 0 && (<><h3>{title}</h3><ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul></>);
  return (
    <>
      <p className="muted">{g.organization} · {SOURCE_CHANNEL_LABELS[g.sourceChannel]}</p>
      {g.doNotPayRegistrationFirst && (
        <p className={styles.alert}>Do not pay your FIRST registration invoice yet. Paying early forfeits this award.</p>
      )}
      <p>{g.description}</p>
      <p>
        <strong>{g.amountDisplay}</strong><br />
        Opens: {formatOpenDate(g)}<br />
        Due: {formatDueDate(g)}<br />
        Programs: {g.eligiblePrograms.map((p) => PROGRAM_SHORT_LABELS[p]).join(", ")}<br />
        Where: {whereText(g.eligibleStates)}
      </p>
      {list("Verify before applying", g.confirmationNeeded)}
      {list("Who qualifies", g.qualifications)}
      {list("What it can pay for", g.allowedUses)}
      <div className="row">
        <a href={g.applicationUrl} target="_blank" rel="noreferrer">Apply on the funder’s site</a>
        <a href={g.sourceUrl} target="_blank" rel="noreferrer">Source page</a>
        {g.dueDate && <button onClick={() => downloadGrantIcs(g)}>Add deadline to calendar</button>}
      </div>
      <p className="muted">
        {g.lastVerifiedAt ? `Checked ${g.lastVerifiedAt}. Funders change details, so confirm on their site.` : "Sent in by a community member. Confirm every detail on the funder’s site."}
      </p>
    </>
  );
}
