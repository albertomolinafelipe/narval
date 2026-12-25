import { TrendingUp, Users } from "lucide-react";
import type { Startup } from "@/lib/startup/profile";

interface Props {
  startup: Pick<Startup, "is_hiring" | "is_raising">;
  size?: number;
}

/**
 * "Need crew" / "Raising" marks. These are the two things a startup can say it
 * wants, so they ride along with the name wherever it's listed instead of
 * staying buried in the profile.
 */
export function StatusPills({ startup, size = 11 }: Props) {
  if (!startup.is_hiring && !startup.is_raising) return null;

  return (
    <>
      {startup.is_hiring && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-subtle px-2 py-0.5 text-[0.65rem] font-medium text-brand-text">
          <Users size={size} />
          Need crew
        </span>
      )}
      {startup.is_raising && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-subtle px-2 py-0.5 text-[0.65rem] font-medium text-brand-text">
          <TrendingUp size={size} />
          Raising
        </span>
      )}
    </>
  );
}
