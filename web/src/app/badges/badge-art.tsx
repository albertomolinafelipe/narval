import { BadgeCheck, Sprout } from "lucide-react";
import { InstagramGradientIcon } from "@/app/_components/shared/instagram-icon";
import type { Badge } from "./badges";

export function BadgeArt({ art }: { art: Badge["art"] }) {
  return (
    <span
      aria-hidden
      className="flex h-28 w-28 items-center justify-center rounded-full border border-border bg-bg shadow-lg ring-1 ring-inset ring-white/40"
    >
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
