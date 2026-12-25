"use client";

import { useEffect, useState } from "react";

export interface SceneEnv {
  /** The reader asked for less motion: play the story as a static composition. */
  reduced: boolean;
  /** A phone-sized viewport: fewer elements, shorter travel, no line work. */
  compact: boolean;
}

/**
 * What the About scenes need to know about the device before they choose how
 * much to put on screen.
 *
 * Both answers start at their richest value so the server and the first client
 * render agree; the real ones land in an effect, one paint later. The scenes
 * open empty, so nothing is visible to flicker when they do.
 */
export function useSceneEnv(): SceneEnv {
  const [env, setEnv] = useState<SceneEnv>({ reduced: false, compact: false });

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // One split, at Tailwind's `md`: a phone version and a desktop version.
    // Anything wider than a phone gets the desktop story.
    const narrow = window.matchMedia("(max-width: 767px)");

    const read = () =>
      setEnv({ reduced: motion.matches, compact: narrow.matches });

    read();
    for (const q of [motion, narrow]) q.addEventListener("change", read);
    return () => {
      for (const q of [motion, narrow]) q.removeEventListener("change", read);
    };
  }, []);

  return env;
}
