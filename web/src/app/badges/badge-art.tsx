import Image from "next/image";
import { BadgeCheck, Sprout } from "lucide-react";
import { InstagramGradientIcon } from "@/app/_components/shared/instagram-icon";
import type { Badge } from "./badges";

/**
 * The medallion a badge is painted on. Shared with the About story, so an
 * earned badge looks the same wherever the reader meets it.
 */
export function BadgeArt({ art }: { art: Badge["art"] }) {
  // The month badge ships as an opaque PNG, so it goes in the same medallion as
  // the glyphs and is scaled past the rim to clip the white corners off.
  if (art === "month") {
    return (
      <span className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-border shadow-lg">
        <Image
          src="/badge-startup-of-the-month.png"
          alt=""
          width={128}
          height={128}
          className="h-[7.8rem] w-[7.8rem] max-w-none"
        />
      </span>
    );
  }

  // The domain and Instagram marks are glyphs, so they get a medallion to sit
  // in — otherwise they'd read as icons next to a painted badge.
  return (
    <span className="flex h-28 w-28 items-center justify-center rounded-full border border-border bg-bg shadow-lg ring-1 ring-inset ring-white/40">
      {art === "domain" ? (
        <BadgeCheck size={56} className="text-brand" strokeWidth={1.5} />
      ) : art === "early-adopter" ? (
        <Sprout size={56} className="text-brand" strokeWidth={1.5} />
      ) : (
        <InstagramGradientIcon size={52} />
      )}
    </span>
  );
}
