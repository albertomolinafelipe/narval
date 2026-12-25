"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSceneEnv } from "./scene-env";

/**
 * Plays the scroll story on its own.
 *
 * Every scene reads its progress off the page's scroll position, so a story
 * that plays itself does not need a second way to drive the scenes — it only
 * needs to do the scrolling. Nothing in any scene changes, and the reader can
 * take over mid-sentence: the first wheel, touch or key stops the playback
 * exactly where it is, because a page that fights the reader for the scrollbar
 * is worse than one that never offered to move.
 */

/** A third of a screen per second: about two seconds on each line of the story. */
const SCREENS_PER_SECOND = 0.33;

export function StoryPlayer({ targetId }: { targetId: string }) {
  const { reduced } = useSceneEnv();
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [minutes, setMinutes] = useState(0);
  const [mounted, setMounted] = useState(false);
  const pill = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  const bounds = useCallback(() => {
    const story = document.getElementById(targetId);
    if (!story) return null;
    const box = story.getBoundingClientRect();
    const top = box.top + window.scrollY;
    return { top, end: top + box.height - window.innerHeight };
  }, [targetId]);

  // The pill only exists while the reader is inside the story, and it says how
  // long the story runs — "how much is left" is the actual complaint behind
  // "this is long", and a number answers it before they commit to anything.
  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const at = bounds();
      if (!at) return;
      const travel = at.end - at.top;
      setMinutes(
        Math.max(
          1,
          Math.round(travel / (window.innerHeight * SCREENS_PER_SECOND) / 60),
        ),
      );
      const y = window.scrollY;
      setVisible(y > at.top - window.innerHeight * 0.4 && y < at.end);
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [bounds]);

  useEffect(() => {
    if (!playing) return;
    const at = bounds();
    if (!at) return;

    const speed = window.innerHeight * SCREENS_PER_SECOND;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const next = window.scrollY + (speed * (now - last)) / 1000;
      last = now;
      if (next >= at.end) {
        window.scrollTo(0, at.end);
        setPlaying(false);
        return;
      }
      window.scrollTo(0, next);
      frame = requestAnimationFrame(step);
    });

    // Whatever the reader does with their own hands wins. `scroll` is not in
    // this list on purpose: the playback fires it on every frame — and neither
    // is anything aimed at the pill itself, or pressing Pause would cancel the
    // playback and then toggle it straight back on.
    const stop = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && pill.current?.contains(target)) return;
      setPlaying(false);
    };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    for (const name of events)
      window.addEventListener(name, stop, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      for (const name of events) window.removeEventListener(name, stop);
    };
  }, [playing, bounds]);

  const toggle = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    // Pressing play at the end replays rather than doing nothing.
    const at = bounds();
    if (at && window.scrollY >= at.end - 4) window.scrollTo(0, at.top);
    setPlaying(true);
  };

  // A reader who asked for less motion is not offered a page that moves itself;
  // the scenes are already rendered as still compositions for them.
  if (reduced || !mounted) return null;

  // Through a portal, because `.page-enter` leaves a transform on the page
  // wrapper for good (`animation: … both`) and a transformed ancestor makes
  // `position: fixed` resolve against *it* rather than the viewport — the pill
  // would scroll away with the story. `dark` comes along so it keeps the navy
  // palette it is drawn against.
  return createPortal(
    <div className="dark" inert={!visible}>
      <Button
        ref={pill}
        type="button"
        variant="outline"
        size="sm"
        onClick={toggle}
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full border-border/70 bg-bg-raised/70 pl-3 pr-4 text-text shadow-lg backdrop-blur-md transition-opacity duration-500 ${
          visible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
        {playing ? "Pause" : `Watch the story · ${minutes} min`}
      </Button>
    </div>,
    document.body,
  );
}
