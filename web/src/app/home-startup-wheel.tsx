"use client";

import { Avatar } from "@/app/_components/shared/list-panel";
import { useStartupsQuery } from "@/lib/api/use-startups-query";
import { CurvedLoop } from "@/app/_components/shared/curved-loop";

/**
 * A slow carousel of registered startup logos, riding the rim of a wheel whose
 * centre sits below the screen — phone only, where the hero has room to spare
 * because the floating windows are desktop-only.
 *
 * The wheel turns by rotating one parent, and every logo counter-rotates at
 * the same rate so it rides the arc without tipping over.
 */

/** Rim radius in px. Wider than the screen, so the arc reads as a gentle curve. */
const RADIUS = 240;
/** How far below the strip's top edge the wheel's centre sits. */
const CENTRE_Y = 276;
/** One turn. Slow enough to notice only if you watch for it. */
const PERIOD = "44s";
/** Below this there are too few logos to fill the arc, and it looks empty. */
const MIN_LOGOS = 4;
/** Logo diameter in Tailwind units (1 unit = 4px). */
const LOGO = 14;
/**
 * How far above the second screen's top edge the wheel's centre falls. The
 * underside of the rim then breaks the surface a little way down the page,
 * which is where the wheel would reappear if the fold were not in the way.
 */
const UNDERSIDE_RISE = 10;
/** Set once here — the words are the wheel's, not the component's. */
const MARQUEE = "DISCOVER STARTUPS ✦ CONNECT WITH INVESTORS ✦ ";

export function HomeStartupWheel() {
  const { data: startups = [] } = useStartupsQuery({ sort: "trending" });
  const withLogos = startups.filter((s) => s.logo_url);

  if (withLogos.length < MIN_LOGOS) return null;

  // Only about a quarter of the rim is on screen, so the list goes round twice:
  // enough slots to keep the arc populated, and a logo's twin is always half a
  // turn away — off screen — when it is showing.
  const slots = [...withLogos, ...withLogos];
  const step = 360 / slots.length;

  return (
    <div
      aria-hidden
      className="relative mt-10 h-52 w-screen overflow-hidden md:hidden [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent)]"
    >
      <div className="absolute left-1/2 h-0 w-0" style={{ top: CENTRE_Y }}>
        <div
          className="animate-spin [animation-duration:var(--period)] motion-reduce:animate-none"
          style={{ "--period": PERIOD } as React.CSSProperties}
        >
          {slots.map((s, i) => (
            <div
              key={`${s.id}-${i}`}
              className="absolute -ml-7 -mt-7"
              style={{
                transform: `rotate(${i * step}deg) translateY(${-RADIUS}px)`,
              }}
            >
              {/* Undoes the turn of the wheel… */}
              <div
                className="animate-spin [animation-direction:reverse] [animation-duration:var(--period)] motion-reduce:animate-none"
                style={{ "--period": PERIOD } as React.CSSProperties}
              >
                {/* …and this undoes the slot's own place on the rim. */}
                <div
                  className="rounded-full bg-bg-raised shadow-md ring-1 ring-border/60"
                  style={{ transform: `rotate(${-i * step}deg)` }}
                >
                  <Avatar entity={s} size={LOGO} circle />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The underside of the same wheel, surfacing at the top of the screen below.
 *
 * The logos ride the top of the rim at the foot of the hero; the fold cuts the
 * circle in half, and this is where it comes back up. The words are set along
 * the bottom of the ring rather than the top, so they read the right way up,
 * and the ring turns on the same clock as the logos — on a wheel going one
 * way, the top travels right while the underside travels left, which is what
 * these two do.
 */
export function HomeWheelWords() {
  const { data: startups = [] } = useStartupsQuery({ sort: "trending" });

  // The wheel and its underside are one object: if there are too few logos to
  // show the rim, there is no wheel for these words to belong to.
  if (startups.filter((s) => s.logo_url).length < MIN_LOGOS) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 flex justify-center text-brand/40 md:hidden"
      style={{ marginTop: -UNDERSIDE_RISE - RADIUS }}
    >
      <CurvedLoop
        text={MARQUEE}
        radius={RADIUS}
        period={PERIOD}
        flip
        className="text-[17px] font-semibold uppercase [letter-spacing:0.16em]"
      />
    </div>
  );
}
