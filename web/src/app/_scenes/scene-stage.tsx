"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";

/**
 * The frame every About scene is told inside: a tall section that provides the
 * scroll distance, and a stage pinned to the viewport that holds the picture
 * still while the reader travels through it.
 *
 * Scenes 02–07 mount the same way — give them a length and read the progress
 * handed to the children. Progress runs 0 → 1 across the section, so a scene
 * never has to know where it sits on the page.
 *
 * Progress is measured here rather than with framer's `useScroll`, which stayed
 * pinned at 0 against this layout. It is the same arithmetic that hook does —
 * how far the section's top has travelled past the top of the viewport — and
 * it writes into a motion value, so everything downstream is still framer and
 * still runs outside React's render pass.
 */
/**
 * How much scroll a scene gets, and therefore how fast its story reads.
 *
 * The stage is pinned, so a scene's whole timeline plays out in this height
 * *minus* one viewport — at 280vh that left 180vh of travel for seven beats,
 * which went by faster than anyone could follow. Raise these to slow every
 * scene down together; they are the only numbers that set the pace.
 */
export const SCENE_LENGTH = {
  full: "480vh",
  compact: "420vh",
  /**
   * Scene 03 runs a product through four phases instead of telling one line,
   * so it needs more room to keep the same reading speed as the others.
   */
  product: "760vh",
  productCompact: "660vh",
  /**
   * The /about acts carry more in one pinned stage than a scene does — Act 02
   * states the problem and then walks the whole product — so they are longer
   * on purpose. Three of them still come to about half the home story.
   */
  act: "1200vh",
  actCompact: "1040vh",
};

export function SceneStage({
  /** Scroll distance, e.g. "340vh". Longer means a slower, calmer scene. */
  length,
  children,
}: {
  length: string;
  children: (progress: MotionValue<number>) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useMotionValue(0);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;

    let frame = 0;

    const measure = () => {
      frame = 0;
      const box = section.getBoundingClientRect();
      // The stage is pinned for exactly the section's height minus one
      // viewport, which is the whole travel the reader has to spend.
      const travel = box.height - window.innerHeight;
      if (travel <= 0) return;
      progress.set(Math.min(1, Math.max(0, -box.top / travel)));
    };

    const onScroll = () => {
      // One read per frame: a scroll event can fire several times a frame and
      // getBoundingClientRect forces layout every time it is called.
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
  }, [progress]);

  return (
    <div ref={ref} style={{ height: length }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        {children(progress)}
      </div>
    </div>
  );
}
