"use client";

/**
 * Page title, the team profile as one fill-in sentence, and the filter row.
 * Every control applies immediately; only the search box is debounced.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/shadcn/button";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Input } from "@/components/shadcn/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import {
  FUNDING_LABELS,
  FUNDING_SHORT_LABELS,
  NATIONAL_ONLY_LABEL,
  ORG_TYPE_LABELS,
  PROGRAM_LABELS,
  PROGRAM_SHORT_LABELS,
  SORT_LABELS,
  STAGE_LABELS,
  US_STATES,
  stateName,
} from "@/lib/grants/labels";
import { MAX_SEARCH_LENGTH } from "@/lib/grants/query-params";
import {
  DEFAULT_SORT,
  FIRST_PROGRAMS,
  FUNDING_CATEGORIES,
  NATIONAL,
  ORG_TYPES,
  SORT_OPTIONS,
  TEAM_STAGES,
  type GrantQuery,
  type OrgType,
  type TeamStage,
} from "@/lib/grants/types";

export interface ProfileBarProps {
  query: GrantQuery;
  onChange: (next: GrantQuery) => void;
  onReset: () => void;
  activeCount: number;
  /** null while loading or after an error. */
  resultCount: number | null;
  onOpenPaymentRule: () => void;
}

const SEARCH_DEBOUNCE_MS = 300;
/** Radix Select has no empty-string items, so "any" stands for "no filter". */
const ANY = "any";

/** How each choice reads inside the sentence (the menus show the full labels). */
const STAGE_WORDS: Record<TeamStage, string> = {
  ROOKIE: "rookie",
  SECOND_YEAR: "second-year",
  VETERAN: "veteran",
  SIBLING: "sibling",
};

const ORG_WORDS: Record<OrgType, { article: string; words: string }> = {
  PUBLIC_CHARTER_SCHOOL: { article: "a", words: "public or charter school" },
  PRIVATE_SCHOOL: { article: "a", words: "private school" },
  NONPROFIT_501C3: { article: "a", words: "501(c)(3) nonprofit" },
  INDEPENDENT_COMMUNITY: { article: "an", words: "independent community group" },
  HOMESCHOOL: { article: "a", words: "homeschool group" },
};

type Option = { value: string; label: string };

const PROGRAM_OPTIONS: Option[] = FIRST_PROGRAMS.map((code) => ({ value: code, label: PROGRAM_LABELS[code] }));
const STAGE_OPTIONS: Option[] = TEAM_STAGES.map((code) => ({ value: code, label: STAGE_LABELS[code] }));
const ORG_OPTIONS: Option[] = ORG_TYPES.map((code) => ({ value: code, label: ORG_TYPE_LABELS[code] }));
const LOCATION_OPTIONS: Option[] = [
  { value: NATIONAL, label: NATIONAL_ONLY_LABEL },
  ...US_STATES.map((state) => ({ value: state.code, label: state.name })),
];
const FUNDING_OPTIONS: Option[] = FUNDING_CATEGORIES.map((code) => ({ value: code, label: FUNDING_LABELS[code] }));
const SORT_CHOICES: Option[] = SORT_OPTIONS.map((code) => ({ value: code, label: SORT_LABELS[code] }));

function Picker({
  id,
  label,
  className,
  value,
  display,
  anyLabel,
  options,
  onSelect,
}: {
  id?: string;
  /** Accessible name; omit when a <label htmlFor={id}> names the control. */
  label?: string;
  className: string;
  value: string;
  /** Trigger text. Passed explicitly so it is present in the prerendered HTML. */
  display: string;
  /** Omit for selects without an "any" choice. */
  anyLabel?: string;
  options: Option[];
  /** Receives "" for the "any" choice. */
  onSelect: (value: string) => void;
}) {
  return (
    <Select value={value || ANY} onValueChange={(next) => onSelect(next === ANY ? "" : next)}>
      <SelectTrigger id={id} className={className} aria-label={label} data-set={value ? "true" : "false"}>
        <SelectValue>{display}</SelectValue>
      </SelectTrigger>
      <SelectContent className="menu" position="popper" align="start">
        {anyLabel ? <SelectItem value={ANY}>{anyLabel}</SelectItem> : null}
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Local search draft: applied after a pause or on Enter, resynced on reset and back/forward. */
function useSearchDraft(query: GrantQuery, onChange: (next: GrantQuery) => void) {
  const applied = query.search ?? "";
  const [draft, setDraft] = useState(applied);
  const [seen, setSeen] = useState(applied);
  const [lastSent, setLastSent] = useState(applied);
  // Resync on external changes, but not on the echo of a value sent from here
  // (the user may have typed further since).
  if (applied !== seen) {
    setSeen(applied);
    if (applied !== lastSent) {
      setDraft(applied);
      setLastSent(applied);
    }
  }

  const latest = useRef({ query, onChange, draft });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    latest.current = { query, onChange, draft };
  });
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function cancel() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }

  function emit(raw: string) {
    cancel();
    const value = raw.trim();
    setLastSent(value);
    const current = latest.current.query;
    if (value === (current.search ?? "")) return;
    const next: GrantQuery = { ...current };
    if (value) next.search = value;
    else delete next.search;
    latest.current.onChange(next);
  }

  return {
    draft,
    type(raw: string) {
      setDraft(raw);
      cancel();
      timer.current = setTimeout(() => {
        // A reset or back/forward may have replaced the draft while we waited.
        if (latest.current.draft === raw) emit(raw);
      }, SEARCH_DEBOUNCE_MS);
    },
    submit: emit,
    clear() {
      cancel();
      setDraft("");
      setLastSent("");
    },
  };
}

function countLabel(count: number, filtered: boolean): string {
  const noun = count === 1 ? "grant" : "grants";
  if (!filtered) return `${count} ${noun}`;
  return `${count} ${noun} ${count === 1 ? "matches" : "match"}`;
}

export function ProfileBar({
  query,
  onChange,
  onReset,
  activeCount,
  resultCount,
  onOpenPaymentRule,
}: ProfileBarProps) {
  const baseId = useId();
  const ids = {
    search: `${baseId}-search`,
    funding: `${baseId}-funding`,
    sort: `${baseId}-sort`,
    payFirst: `${baseId}-payfirst`,
    closed: `${baseId}-closed`,
    more: `${baseId}-more`,
  };
  const [moreOpen, setMoreOpen] = useState(false);
  const search = useSearchDraft(query, onChange);

  function apply(patch: Partial<GrantQuery>) {
    const next: GrantQuery = { ...query, ...patch };
    for (const key of ["program", "stage", "orgType", "location", "funding", "search"] as const) {
      if (!next[key]) delete next[key];
    }
    onChange(next);
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    search.submit(event.currentTarget.value);
  }

  function handleReset() {
    search.clear();
    onReset();
  }

  const { program, stage, orgType, location, funding } = query;
  const org = orgType ? ORG_WORDS[orgType] : null;
  const national = location === NATIONAL;
  /** Filters in use among those tucked behind "More filters" on phones. */
  const moreCount = [funding, query.sort !== DEFAULT_SORT, query.payFirstOnly, !query.showClosed].filter(Boolean).length;

  return (
    <div className="hd-profile container">
      <h1 className="hd-title">What can your team still apply for?</h1>

      <div role="search" aria-label="Filter grants">
        <div role="group" aria-label="Your team profile">
          <p className="hd-sentence">
            Show grants for{" "}
            <Picker
              className="hd-blank"
              label="Team stage"
              value={stage ?? ""}
              display={stage ? STAGE_WORDS[stage] : "any stage"}
              anyLabel="Any stage"
              options={STAGE_OPTIONS}
              onSelect={(v) => apply({ stage: TEAM_STAGES.find((s) => s === v) })}
            />{" "}
            <Picker
              className="hd-blank"
              label="Program"
              value={program ?? ""}
              display={program ? PROGRAM_SHORT_LABELS[program] : "any program"}
              anyLabel="Any program"
              options={PROGRAM_OPTIONS}
              onSelect={(v) => apply({ program: FIRST_PROGRAMS.find((p) => p === v) })}
            />{" "}
            teams at {org ? `${org.article} ` : ""}
            <Picker
              className="hd-blank"
              label="Organization type"
              value={orgType ?? ""}
              display={org ? org.words : "any organization"}
              anyLabel="Any organization"
              options={ORG_OPTIONS}
              onSelect={(v) => apply({ orgType: ORG_TYPES.find((o) => o === v) })}
            />{" "}
            {national ? "with " : "in "}
            {/* Keeps the full stop from wrapping onto its own line. */}
            <span className="hd-nowrap">
              <Picker
                className="hd-blank"
                label="Location"
                value={location ?? ""}
                display={national ? "national grants only" : location ? stateName(location) : "any state"}
                anyLabel="Any state"
                options={LOCATION_OPTIONS}
                onSelect={(v) => apply({ location: v || undefined })}
              />
              .
            </span>
          </p>
        </div>

        <div className="hd-filters">
          <div className="hd-field hd-field-search">
            <label className="hd-label" htmlFor={ids.search}>
              Search
            </label>
            <Input
              id={ids.search}
              className="control"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              maxLength={MAX_SEARCH_LENGTH}
              placeholder="Sponsor, keyword or state"
              value={search.draft}
              onChange={(event) => search.type(event.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
          </div>

          <Button
            variant="secondary"
            className="hd-more-toggle"
            aria-expanded={moreOpen}
            aria-controls={ids.more}
            onClick={() => setMoreOpen((open) => !open)}
          >
            {moreOpen ? "Fewer filters" : "More filters"}
            {moreCount > 0 ? <span className="num">({moreCount} on)</span> : null}
          </Button>

          <div id={ids.more} className="hd-more" data-open={moreOpen ? "true" : "false"}>
            <div className="hd-field hd-field-select">
              <label className="hd-label" htmlFor={ids.funding}>
                Funding type
              </label>
              <Picker
                id={ids.funding}
                className="control"
                value={funding ?? ""}
                display={funding ? FUNDING_SHORT_LABELS[funding] : "All types"}
                anyLabel="All types"
                options={FUNDING_OPTIONS}
                onSelect={(v) => apply({ funding: FUNDING_CATEGORIES.find((c) => c === v) })}
              />
            </div>

            <div className="hd-field hd-field-select">
              <label className="hd-label" htmlFor={ids.sort}>
                Sort by
              </label>
              <Picker
                id={ids.sort}
                className="control"
                value={query.sort}
                display={SORT_LABELS[query.sort]}
                options={SORT_CHOICES}
                onSelect={(v) => {
                  const sort = SORT_OPTIONS.find((s) => s === v);
                  if (sort) apply({ sort });
                }}
              />
            </div>

            <div className="hd-toggles">
              <label className="hd-toggle" htmlFor={ids.payFirst}>
                <Checkbox
                  id={ids.payFirst}
                  className="check"
                  checked={query.payFirstOnly}
                  onCheckedChange={(checked) => apply({ payFirstOnly: checked === true })}
                />
                Pay-first only
              </label>
              <label className="hd-toggle" htmlFor={ids.closed}>
                <Checkbox
                  id={ids.closed}
                  className="check"
                  checked={query.showClosed}
                  onCheckedChange={(checked) => apply({ showClosed: checked === true })}
                />
                Show closed
              </label>
              <Button variant="bare" className="link-btn hd-clear" onClick={handleReset}>
                Clear all
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="hd-summary">
        {/* Stays mounted so changes are announced. */}
        <p className="hd-count num" role="status" aria-live="polite" aria-atomic="true">
          {resultCount === null ? "" : countLabel(resultCount, activeCount > 0)}
        </p>
        {activeCount > 0 ? (
          <button type="button" className="link-btn hd-clear-phone" onClick={handleReset}>
            Clear all
          </button>
        ) : null}
        <button type="button" className="link-btn hd-rule" aria-haspopup="dialog" onClick={onOpenPaymentRule}>
          Read before paying FIRST registration
        </button>
      </div>
    </div>
  );
}
