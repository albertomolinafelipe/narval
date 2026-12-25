"use client";

import { useEffect, useState } from "react";

/** Timestamp of the most recent visit, carried between visits. */
const VISIT_KEY = "narval:last-visit";

/** The comparison point for this tab, so a reload doesn't clear the marks. */
const SINCE_KEY = "narval:since";

/**
 * When the reader was last here, so a list can mark what arrived since.
 *
 * Two stores, because they answer different questions. localStorage remembers
 * when the last visit happened and survives the browser closing; sessionStorage
 * pins the comparison point for as long as this tab is open, so reloading mid-
 * visit doesn't move the goalposts and wipe what was just marked.
 *
 * Returns null on a first visit, and whenever the browser won't give up its
 * storage (private windows, blocked site data). Nothing is marked rather than
 * everything: on a first visit every startup qualifies, which says nothing.
 *
 * The stamp never leaves this browser, so it costs no request and works
 * signed out.
 */
export function useLastVisit(): number | null {
  const [since, setSince] = useState<number | null>(null);

  useEffect(() => {
    let resolved: number | null = null;

    try {
      const pinned = readStamp(window.sessionStorage, SINCE_KEY);
      if (pinned !== null) {
        // Same visit, reloaded: keep comparing against the same moment.
        resolved = pinned;
      } else {
        resolved = readStamp(window.localStorage, VISIT_KEY);
        if (resolved !== null) {
          window.sessionStorage.setItem(SINCE_KEY, String(resolved));
        }
        window.localStorage.setItem(VISIT_KEY, String(Date.now()));
      }
    } catch {
      // Storage unavailable — the page works, it just can't mark anything.
      return;
    }

    if (resolved === null) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read from storage
    setSince(resolved);
  }, []);

  return since;
}

/** A stored timestamp, or null when it's missing or was corrupted. */
function readStamp(store: Storage, key: string): number | null {
  const raw = store.getItem(key);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}
