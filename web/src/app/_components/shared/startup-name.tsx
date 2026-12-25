import { BadgeCheck } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";
import { InstagramGradientIcon } from "@/app/_components/shared/instagram-icon";

interface Props {
  startup: Pick<Startup, "name" | "verified" | "instagram_verified">;
  /** Icon size in px; pick one that matches the surrounding text. */
  size?: number;
  className?: string;
}

/**
 * A startup's name with its verification marks. Kept in one place so the badges
 * follow the name everywhere it appears, not only in the list.
 */
export function StartupName({ startup, size = 13, className = "" }: Props) {
  return (
    <span className={`flex min-w-0 items-center gap-1 ${className}`}>
      <span className="truncate">{startup.name}</span>
      {startup.verified && (
        <BadgeCheck size={size} className="shrink-0 text-brand" />
      )}
      {startup.instagram_verified && (
        <InstagramGradientIcon size={size} className="shrink-0" />
      )}
    </span>
  );
}
