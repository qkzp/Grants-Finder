"use client";

/**
 * Shortlist ("Track") store: a tiny localStorage-backed external store read with
 * useSyncExternalStore, so it is SSR-safe (server snapshot = empty) and in sync across tabs.
 */
import { useCallback, useSyncExternalStore } from "react";
import type { GrantDTO, IsoDate } from "./types";

export interface ShortlistItem {
  id: string;
  title: string;
  organization: string;
  dueDate: IsoDate | null;
  amountDisplay: string;
  /** Snapshot at track time; refreshed when the grant is seen again in results. */
  daysUntilDue: number | null;
  status: GrantDTO["status"];
  addedAt: string;
}

const STORAGE_KEY = "fgf.shortlist.v1";
const EMPTY: ShortlistItem[] = [];
const listeners = new Set<() => void>();
let cache: ShortlistItem[] | null = null;

function read(): ShortlistItem[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cache = Array.isArray(parsed)
      ? parsed.filter((i): i is ShortlistItem => typeof i?.id === "string" && typeof i?.title === "string")
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: ShortlistItem[]) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage full or disabled: keep in-memory state */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function toItem(grant: GrantDTO): ShortlistItem {
  return {
    id: grant.id,
    title: grant.title,
    organization: grant.organization,
    dueDate: grant.dueDate,
    amountDisplay: grant.amountDisplay,
    daysUntilDue: grant.daysUntilDue,
    status: grant.status,
    addedAt: new Date().toISOString(),
  };
}

export interface ShortlistApi {
  items: ShortlistItem[];
  isTracked: (id: string) => boolean;
  /** Adds or removes; returns true when the grant is now tracked. */
  toggle: (grant: GrantDTO) => boolean;
  remove: (id: string) => void;
  /** Refresh stored snapshots (countdown/status) from freshly fetched grants. */
  sync: (grants: GrantDTO[]) => void;
}

export function useShortlist(): ShortlistApi {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);

  const isTracked = useCallback((id: string) => items.some((i) => i.id === id), [items]);

  const toggle = useCallback((grant: GrantDTO) => {
    const current = read();
    if (current.some((i) => i.id === grant.id)) {
      write(current.filter((i) => i.id !== grant.id));
      return false;
    }
    // Newest first so the slide-in happens at the top of the panel.
    write([toItem(grant), ...current]);
    return true;
  }, []);

  const remove = useCallback((id: string) => write(read().filter((i) => i.id !== id)), []);

  const sync = useCallback((grants: GrantDTO[]) => {
    const current = read();
    let changed = false;
    const next = current.map((item) => {
      const fresh = grants.find((g) => g.id === item.id);
      if (!fresh) return item;
      if (fresh.daysUntilDue === item.daysUntilDue && fresh.status === item.status && fresh.dueDate === item.dueDate) {
        return item;
      }
      changed = true;
      return { ...item, dueDate: fresh.dueDate, daysUntilDue: fresh.daysUntilDue, status: fresh.status };
    });
    if (changed) write(next);
  }, []);

  return { items, isTracked, toggle, remove, sync };
}
