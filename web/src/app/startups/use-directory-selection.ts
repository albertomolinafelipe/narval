import { useState, useRef, useEffect } from "react";
import type { Startup } from "@/lib/startup/profile";

// Persisted list state so leaving for a profile and coming back restores the
// selected startup and scroll position.
const LIST_STATE_KEY = "startups:list-state";

// Collapse animation duration (ms). Keep in sync with `drop-close` in globals.css.
const CLOSE_MS = 240;

export function useDirectorySelection(startups: Startup[], inline: boolean) {
  const [selectedId, setSelectedId] = useState<Startup["id"] | null>(null);
  // Id of the row playing its collapse animation before it unmounts.
  const [closingId, setClosingId] = useState<Startup["id"] | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Scroll/selection restore across a trip to a startup profile.
  const listRef = useRef<HTMLUListElement>(null);
  const scrollTopRef = useRef(0);
  const selectedIdRef = useRef<Startup["id"] | null>(null);
  // The open row's <li>, so we can bring its header to the top when expanding.
  const selectedRowRef = useRef<HTMLLIElement>(null);
  // Id restored from storage: its row renders already-open (no drop-in
  // animation). Cleared as soon as the user interacts.
  const [restoreOpenId, setRestoreOpenId] = useState<Startup["id"] | null>(
    null,
  );
  const restoredRef = useRef(false);

  // Derive the panel from the current list so favorite and boost updates flow through.
  const selected = startups.find((s) => s.id === selectedId);
  if (selectedId && !selected) setSelectedId(null);

  // Keep a row rendered while it plays its `drop-close` animation, then drop it.
  function startClosing(id: Startup["id"]) {
    setClosingId(id);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setClosingId((cur) => (cur === id ? null : cur));
      closeTimer.current = null;
    }, CLOSE_MS);
  }

  // Collapse the open card: animate it out, and deselect immediately so nothing
  // else treats it as selected while it plays out.
  function collapse() {
    if (!selected) return;
    setRestoreOpenId(null);
    if (inline) startClosing(selected.id);
    setSelectedId(null);
  }

  // Clear any pending collapse timer on unmount.
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  // Track the latest selected id for the unmount save below.
  useEffect(() => {
    selectedIdRef.current = selected?.id ?? null;
  }, [selected]);

  // Save selection + scroll on unmount so we can restore them on return.
  useEffect(
    () => () => {
      try {
        sessionStorage.setItem(
          LIST_STATE_KEY,
          JSON.stringify({
            selectedId: selectedIdRef.current,
            scrollTop: scrollTopRef.current,
          }),
        );
      } catch {
        // sessionStorage may be unavailable (private mode / SSR) — ignore.
      }
    },
    [],
  );

  // Restore selection + scroll once the list data is available. Runs once.
  useEffect(() => {
    if (restoredRef.current || startups.length === 0) return;
    restoredRef.current = true;

    let saved: { selectedId: Startup["id"] | null; scrollTop: number } | null =
      null;
    try {
      const raw = sessionStorage.getItem(LIST_STATE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {
      // ignore
    }
    if (!saved) return;

    if (saved.selectedId != null) {
      const match = startups.find((s) => s.id === saved.selectedId);
      if (match) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage
        setRestoreOpenId(match.id);
        setSelectedId(match.id);
      }
    }

    // Wait for the (possibly newly-selected, already-open) row to render, then
    // set the scroll position.
    const target = saved.scrollTop ?? 0;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (listRef.current) listRef.current.scrollTop = target;
      }),
    );
  }, [startups]);

  // When a row opens, a previously-open row above it collapses and can push the
  // clicked header up out of view. Once the expand/collapse animations settle,
  // gently scroll the opened header to the top of the list if it isn't fully
  // visible. Skipped for a row restored from storage (that sets its own scroll).
  useEffect(() => {
    if (!inline || !selectedId || restoreOpenId === selectedId) return;
    let raf = 0;
    const t = setTimeout(() => {
      const li = selectedRowRef.current;
      const ul = listRef.current;
      if (!li || !ul) return;
      const liRect = li.getBoundingClientRect();
      const ulRect = ul.getBoundingClientRect();
      if (liRect.top >= ulRect.top && liRect.top < ulRect.bottom) return;
      // Custom eased scroll so the movement is slower/gentler than the browser's
      // native smooth scroll.
      const from = ul.scrollTop;
      const to = from + liRect.top - ulRect.top;
      const started = performance.now();
      const DURATION = 550;
      const ease = (x: number) =>
        x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      const step = (now: number) => {
        const p = Math.min(1, (now - started) / DURATION);
        ul.scrollTop = from + (to - from) * ease(p);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, CLOSE_MS);
    return () => {
      clearTimeout(t);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [inline, selectedId, restoreOpenId]);

  function handleStartupClick(startup: Startup) {
    // Any manual interaction ends the "restored" state, so rows animate again.
    setRestoreOpenId(null);
    if (selected?.id === startup.id) {
      collapse();
      return;
    }
    // Switching: animate the previously open row out while the new one opens.
    if (inline && selected) startClosing(selected.id);
    setSelectedId(startup.id);
  }

  return {
    selected,
    collapse,
    closingId,
    restoreOpenId,
    handleStartupClick,
    listRef,
    selectedRowRef,
    scrollTopRef,
  };
}
