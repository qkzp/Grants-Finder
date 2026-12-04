/**
 * URL search-param <-> GrantQuery mapping, shared by the client (URL sync) and GET /api/grants.
 * Client-safe.
 *
 *   ?program=FTC&stage=ROOKIE&org=PUBLIC_CHARTER_SCHOOL&location=DE&funding=DIRECT_CASH&sort=amount&closed=1
 *
 * Defaults (sort=due, closed grants shown, unset filters) are omitted when serializing so URLs stay short.
 * Hiding closed grants is the only closed-related value written to the URL: closed=0.
 */
import { STATE_CODES } from "./labels";
import {
  DEFAULT_SORT,
  FIRST_PROGRAMS,
  FUNDING_CATEGORIES,
  NATIONAL,
  ORG_TYPES,
  SORT_OPTIONS,
  TEAM_STAGES,
  type GrantQuery,
  type TeamProfile,
} from "./types";

export const QUERY_KEYS = {
  program: "program",
  stage: "stage",
  orgType: "org",
  location: "location",
  funding: "funding",
  sort: "sort",
  showClosed: "closed",
  search: "q",
  payFirstOnly: "payfirst",
} as const;

/** Closed grants are included unless a visitor unchecks "Show closed grants" (URL closed=0). */
export const DEFAULT_QUERY: GrantQuery = { sort: DEFAULT_SORT, showClosed: true, payFirstOnly: false };

/** Longest keyword accepted (longer input is truncated). */
export const MAX_SEARCH_LENGTH = 80;

type ParamSource =
  | URLSearchParams
  | { get(name: string): string | null }
  | Record<string, string | string[] | undefined>;

function read(source: ParamSource, key: string): string | undefined {
  let raw: string | string[] | null | undefined;
  if (typeof (source as URLSearchParams).get === "function") {
    raw = (source as { get(name: string): string | null }).get(key);
  } else {
    raw = (source as Record<string, string | string[] | undefined>)[key];
  }
  const value = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function pick<T extends string>(allowed: readonly T[], value: string | undefined): T | undefined {
  if (value === undefined) return undefined;
  const upper = value.toUpperCase();
  return (allowed as readonly string[]).includes(upper) ? (upper as T) : undefined;
}

export function isValidLocation(value: string): boolean {
  return value === NATIONAL || STATE_CODES.has(value);
}

export interface ParsedGrantQuery {
  query: GrantQuery;
  /** Param keys that were present but held unrecognized values (they are ignored). */
  invalid: string[];
}

export function parseGrantQuery(source: ParamSource): ParsedGrantQuery {
  const invalid: string[] = [];
  const take = <T extends string>(key: string, allowed: readonly T[]): T | undefined => {
    const raw = read(source, key);
    const value = pick(allowed, raw);
    if (raw !== undefined && value === undefined) invalid.push(key);
    return value;
  };

  const program = take(QUERY_KEYS.program, FIRST_PROGRAMS);
  const stage = take(QUERY_KEYS.stage, TEAM_STAGES);
  const orgType = take(QUERY_KEYS.orgType, ORG_TYPES);
  const funding = take(QUERY_KEYS.funding, FUNDING_CATEGORIES);

  const rawLocation = read(source, QUERY_KEYS.location)?.toUpperCase();
  let location: string | undefined;
  if (rawLocation !== undefined) {
    if (isValidLocation(rawLocation)) location = rawLocation;
    else invalid.push(QUERY_KEYS.location);
  }

  const rawSort = read(source, QUERY_KEYS.sort)?.toLowerCase();
  let sort = DEFAULT_SORT;
  if (rawSort !== undefined) {
    if ((SORT_OPTIONS as readonly string[]).includes(rawSort)) sort = rawSort as GrantQuery["sort"];
    else invalid.push(QUERY_KEYS.sort);
  }

  const rawClosed = read(source, QUERY_KEYS.showClosed)?.toLowerCase();
  let showClosed = DEFAULT_QUERY.showClosed;
  if (rawClosed !== undefined) {
    if (rawClosed === "1" || rawClosed === "true") showClosed = true;
    else if (rawClosed === "0" || rawClosed === "false") showClosed = false;
    else invalid.push(QUERY_KEYS.showClosed);
  }

  const rawPayFirst = read(source, QUERY_KEYS.payFirstOnly)?.toLowerCase();
  let payFirstOnly = false;
  if (rawPayFirst !== undefined) {
    if (rawPayFirst === "1" || rawPayFirst === "true") payFirstOnly = true;
    else if (rawPayFirst !== "0" && rawPayFirst !== "false") invalid.push(QUERY_KEYS.payFirstOnly);
  }

  const search = read(source, QUERY_KEYS.search)?.replace(/[\x00-\x1F\x7F]/g, "").slice(0, MAX_SEARCH_LENGTH).trim();

  const query: GrantQuery = { sort, showClosed, payFirstOnly };
  if (search) query.search = search;
  if (program) query.program = program;
  if (stage) query.stage = stage;
  if (orgType) query.orgType = orgType;
  if (location) query.location = location;
  if (funding) query.funding = funding;
  return { query, invalid };
}

/** Canonical URLSearchParams for a query (stable key order; defaults omitted). */
export function serializeGrantQuery(query: GrantQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.program) params.set(QUERY_KEYS.program, query.program);
  if (query.stage) params.set(QUERY_KEYS.stage, query.stage);
  if (query.orgType) params.set(QUERY_KEYS.orgType, query.orgType);
  if (query.location) params.set(QUERY_KEYS.location, query.location);
  if (query.funding) params.set(QUERY_KEYS.funding, query.funding);
  if (query.sort !== DEFAULT_SORT) params.set(QUERY_KEYS.sort, query.sort);
  if (!query.showClosed) params.set(QUERY_KEYS.showClosed, "0");
  if (query.payFirstOnly) params.set(QUERY_KEYS.payFirstOnly, "1");
  if (query.search) params.set(QUERY_KEYS.search, query.search);
  return params;
}

export function profileOf(query: GrantQuery): TeamProfile {
  const { program, stage, orgType, location, funding } = query;
  return { program, stage, orgType, location, funding };
}

export function isProfileEmpty(profile: TeamProfile): boolean {
  return !profile.program && !profile.stage && !profile.orgType && !profile.location && !profile.funding;
}

export function profilesEqual(a: TeamProfile, b: TeamProfile): boolean {
  return (
    a.program === b.program &&
    a.stage === b.stage &&
    a.orgType === b.orgType &&
    a.location === b.location &&
    a.funding === b.funding
  );
}
