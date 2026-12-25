"use client";

import { VariableProximity } from "@/app/_components/shared/variable-proximity";

/**
 * The Narval wordmark, with letters that thicken as the cursor passes them.
 *
 * Geist is a variable font with a 100–900 weight axis, so the effect runs on
 * the app's own typeface: resting at the 700 the wordmark has always been, and
 * reaching 900 under the cursor. No second font is loaded and nothing about the
 * brand changes when the page is still.
 */
export function HomeWordmark() {
  return (
    <h1 className="text-8xl font-bold tracking-tight text-text max-md:text-6xl">
      <VariableProximity
        label="Narval"
        fromFontVariationSettings="'wght' 700"
        toFontVariationSettings="'wght' 900"
        // Roughly three letters either side of the cursor at this size, so the
        // weight travels as a wave rather than snapping one letter at a time.
        radius={150}
        falloff="gaussian"
      />
    </h1>
  );
}
