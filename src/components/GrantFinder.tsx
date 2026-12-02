"use client";

/**
 * GrantFinder — URL-driven directory view (masthead stats, filter rail, grant list, shortlist rail).
 *
 * - The URL is the single source of truth for filters/sort/toggles; changes are written with the
 *   native History API (Next.js syncs pushState/replaceState into useSearchParams).
 * - Fetching: AbortController + monotonically increasing request id, so a slower, older response
 *   can never overwrite a newer one. Stale-while-revalidate: the previous rows stay on screen
 *   (dimmed, aria-busy) while a new query loads, so filtering feels like a settle, not a flash.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useShortlistUi } from "@/components/AppShell";
import { GrantDetail } from "@/components/detail/GrantDetail";
import { PaymentRule } from "@/components/detail/PaymentRule";
import { ProfileBar } from "@/components/header/ProfileBar";
import { GrantResults } from "@/components/results/GrantResults";
import { ShortlistDrawer } from "@/components/shortlist/ShortlistDrawer";
import { DEFAULT_QUERY, parseGrantQuery, serializeGrantQuery } from "@/lib/grants/query-params";
import { useShortlist } from "@/lib/grants/shortlist";
import type { ApiErrorResponse, GrantDTO, GrantQuery, GrantsResponse } from "@/lib/grants/types";

type FetchResult =
  | { key: string; ok: true; data: GrantsResponse }
  | { key: string; ok: false; error: string };

function writeUrl(query: GrantQuery, mode: "push" | "replace") {
  const qs = serializeGrantQuery(query).toString();
  const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  if (url === `${window.location.pathname}${window.location.search}`) return;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

function countActive(q: GrantQuery): number {
  return [q.program, q.stage, q.orgType, q.location, q.funding, q.search, q.payFirstOnly || undefined].filter(
    Boolean,
  ).length;
}

async function fetchGrants(qs: string, signal?: AbortSignal): Promise<GrantsResponse> {
  const response = await fetch(`/api/grants${qs ? `?${qs}` : ""}`, {
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error((body as ApiErrorResponse | null)?.error ?? `The server responded with ${response.status}.`);
  }
  if (!Array.isArray((body as GrantsResponse | null)?.grants)) {
    throw new Error("The server returned an unexpected response.");
  }
  return body as GrantsResponse;
}

export function GrantFinder() {
  const searchParams = useSearchParams();
  const searchString = searchParams.toString();
  const query = useMemo(() => parseGrantQuery(new URLSearchParams(searchString)).query, [searchString]);
  const apiQueryString = useMemo(() => serializeGrantQuery(query).toString(), [query]);

  const shortlist = useShortlist();
  const { sync: syncShortlist } = shortlist;

  // ---- Fetching ------------------------------------------------------------------------------
  const [reloadToken, setReloadToken] = useState(0);
  const fetchKey = `${apiQueryString}#${reloadToken}`;
  const [result, setResult] = useState<FetchResult | null>(null);
  const [lastGood, setLastGood] = useState<GrantsResponse | null>(null);
  const latestRequestId = useRef(0);
  /** Every grant seen this session, so shortlist entries can open details even when filtered out. */
  const seenGrants = useRef(new Map<string, GrantDTO>());

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++latestRequestId.current;
    const isCurrent = () => !controller.signal.aborted && requestId === latestRequestId.current;

    fetchGrants(apiQueryString, controller.signal).then(
      (data) => {
        if (!isCurrent()) return;
        for (const g of data.grants) seenGrants.current.set(g.id, g);
        setResult({ key: fetchKey, ok: true, data });
        setLastGood(data);
        syncShortlist(data.grants);
      },
      (error: unknown) => {
        if (!isCurrent()) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setResult({
          key: fetchKey,
          ok: false,
          error: error instanceof TypeError ? "Network error — check your connection and try again." : String((error as Error).message),
        });
      },
    );
    return () => controller.abort();
  }, [apiQueryString, fetchKey, syncShortlist]);

  const loading = result?.key !== fetchKey;
  const failed = !loading && result !== null && !result.ok;
  const listState = failed ? "error" : !lastGood ? "initial" : loading ? "refreshing" : "ready";
  const grants = lastGood?.grants ?? [];

  // ---- URL updates ---------------------------------------------------------------------------
  const changeQuery = useCallback(
    (next: GrantQuery) => {
      // Typing in search and re-sorting replace history; filter choices push (Back undoes them).
      const onlySoftChange =
        countActive({ ...next, search: undefined }) === countActive({ ...query, search: undefined }) &&
        next.program === query.program &&
        next.stage === query.stage &&
        next.orgType === query.orgType &&
        next.location === query.location &&
        next.funding === query.funding &&
        next.payFirstOnly === query.payFirstOnly &&
        next.showClosed === query.showClosed;
      writeUrl(next, onlySoftChange ? "replace" : "push");
    },
    [query],
  );
  const resetFilters = useCallback(() => writeUrl({ ...DEFAULT_QUERY, sort: query.sort }, "push"), [query.sort]);
  const retry = useCallback(() => setReloadToken((n) => n + 1), []);

  // ---- Shortlist -----------------------------------------------------------------------------
  const drawer = useShortlistUi();
  const { toggle } = shortlist;
  const toggleTrack = useCallback((grant: GrantDTO) => void toggle(grant), [toggle]);

  // ---- Modals --------------------------------------------------------------------------------
  const [selectedGrant, setSelectedGrant] = useState<GrantDTO | null>(null);
  const [paymentRuleOpen, setPaymentRuleOpen] = useState(false);
  const closeGrant = useCallback(() => setSelectedGrant(null), []);
  const openPaymentRule = useCallback(() => setPaymentRuleOpen(true), []);
  const closePaymentRule = useCallback(() => setPaymentRuleOpen(false), []);
  const { setOpen: setDrawerOpen } = drawer;
  const [drawerNotice, setDrawerNotice] = useState("");
  const latestOpen = useRef(0);
  const closeDrawer = useCallback(() => {
    latestOpen.current += 1;
    setDrawerNotice("");
    setDrawerOpen(false);
  }, [setDrawerOpen]);
  /** The drawer stays open until the grant is in hand, so a slow or failed lookup is never silent. */
  const openById = useCallback(
    async (id: string) => {
      const request = ++latestOpen.current;
      let found = seenGrants.current.get(id);
      if (!found) {
        setDrawerNotice("Loading details…");
        try {
          const all = await fetchGrants("closed=1");
          for (const g of all.grants) seenGrants.current.set(g.id, g);
        } catch {
          if (request === latestOpen.current) setDrawerNotice("Couldn't load that grant. Check your connection and try again.");
          return;
        }
        found = seenGrants.current.get(id);
      }
      if (request !== latestOpen.current) return;
      if (!found) {
        setDrawerNotice("That grant is no longer listed. You can remove it from your shortlist.");
        return;
      }
      closeDrawer();
      setSelectedGrant(found);
    },
    [closeDrawer],
  );

  const activeCount = countActive(query);

  return (
    <>
      <ProfileBar
        query={query}
        onChange={changeQuery}
        onReset={resetFilters}
        activeCount={activeCount}
        resultCount={listState === "initial" || listState === "error" ? null : grants.length}
        onOpenPaymentRule={openPaymentRule}
      />
      <div id="results" className="container">
        <GrantResults
          grants={grants}
          state={listState}
          sort={query.sort}
          errorMessage={failed && result && !result.ok ? result.error : undefined}
          hasActiveFilters={activeCount > 0}
          onOpenGrant={setSelectedGrant}
          onRetry={retry}
          onResetFilters={resetFilters}
          isTracked={shortlist.isTracked}
          onToggleTrack={toggleTrack}
        />
      </div>

      <ShortlistDrawer
        open={drawer.open}
        onClose={closeDrawer}
        items={shortlist.items}
        onOpen={(id) => void openById(id)}
        notice={drawerNotice}
        onRemove={shortlist.remove}
      />
      <GrantDetail
        grant={selectedGrant}
        onClose={closeGrant}
        tracked={selectedGrant ? shortlist.isTracked(selectedGrant.id) : false}
        onToggleTrack={toggleTrack}
      />
      <PaymentRule open={paymentRuleOpen} onClose={closePaymentRule} />
    </>
  );
}

/** Prerendered static shell shown until the URL-driven view hydrates. */
export function GrantFinderFallback() {
  const noop = () => {};
  return (
    <>
      <ProfileBar query={DEFAULT_QUERY} onChange={noop} onReset={noop} activeCount={0} resultCount={null} onOpenPaymentRule={noop} />
      <div className="container">
        <GrantResults
          grants={[]}
          state="initial"
          sort={DEFAULT_QUERY.sort}
          hasActiveFilters={false}
          onOpenGrant={noop}
          onRetry={noop}
          onResetFilters={noop}
          isTracked={() => false}
          onToggleTrack={noop}
        />
      </div>
    </>
  );
}
