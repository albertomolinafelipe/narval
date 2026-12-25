"use client";

import { useEffect, useId, useRef } from "react";
import NarvalLogo, { NARVAL_PATH } from "@/app/_components/layout/narval-logo";
import { cn } from "@/lib/utils";

/** How far the light reaches, in the logo's own 670-unit coordinates. */
const SPOT_RADIUS = 210;
const VIEWBOX = 670;

/**
 * The home hero wordmark's narwhal, lit under the cursor.
 *
 * The light is a second copy of the silhouette filled with a radial gradient
 * that follows the pointer, so it can only ever fall on the whale itself — a
 * rectangular glow over a transparent square would light the empty corners too.
 * Its colour comes from `currentColor` on the overlay, which is a brand token,
 * so nothing here names a colour.
 *
 * The hero is `pointer-events-none` (the cards behind it have to stay
 * clickable), so the pointer is tracked on the window and tested against the
 * logo's box rather than listened for on the logo.
 */
export function HomeLogo({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const lightRef = useRef<SVGSVGElement>(null);
  const gradientRef = useRef<SVGRadialGradientElement>(null);

  // Two of these could never share a page today, but an id in a url() reference
  // has to be unique to be correct; the colons React adds are not valid there.
  const gradientId = `narval-spot-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const wrap = wrapRef.current;
    const light = lightRef.current;
    const gradient = gradientRef.current;
    if (!wrap || !light || !gradient) return;

    // No cursor to follow on a touch screen, and reduced motion asks for
    // nothing that chases the pointer. Both simply leave the logo as it is.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The box only moves when the page does, so it is measured then, not on
    // every pointer event.
    let box = wrap.getBoundingClientRect();
    const measure = () => {
      box = wrap.getBoundingClientRect();
    };

    let frame = 0;
    let point = { x: 0, y: 0 };
    let inside = false;

    const apply = () => {
      frame = 0;
      if (!inside) {
        light.style.opacity = "0";
        return;
      }
      gradient.setAttribute(
        "cx",
        (((point.x - box.left) / box.width) * VIEWBOX).toFixed(1),
      );
      gradient.setAttribute(
        "cy",
        (((point.y - box.top) / box.height) * VIEWBOX).toFixed(1),
      );
      light.style.opacity = "1";
    };

    const onPointerMove = (e: PointerEvent) => {
      point = { x: e.clientX, y: e.clientY };
      inside =
        e.clientX >= box.left &&
        e.clientX <= box.right &&
        e.clientY >= box.top &&
        e.clientY <= box.bottom;
      if (frame === 0) frame = requestAnimationFrame(apply);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });

    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, []);

  return (
    <span className={cn("relative inline-block", className)} ref={wrapRef}>
      <NarvalLogo className="h-full w-full" />
      <svg
        ref={lightRef}
        aria-hidden
        viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
        className="pointer-events-none absolute inset-0 h-full w-full text-brand opacity-0 transition-opacity duration-300 ease-out"
      >
        <defs>
          <radialGradient
            ref={gradientRef}
            id={gradientId}
            gradientUnits="userSpaceOnUse"
            cx={VIEWBOX / 2}
            cy={VIEWBOX / 2}
            r={SPOT_RADIUS}
          >
            <stop offset="0" stopColor="currentColor" stopOpacity="0.95" />
            <stop offset="0.45" stopColor="currentColor" stopOpacity="0.55" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path fill={`url(#${gradientId})`} fillRule="evenodd" d={NARVAL_PATH} />
      </svg>
    </span>
  );
}
