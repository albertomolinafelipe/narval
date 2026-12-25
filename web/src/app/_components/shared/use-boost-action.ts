"use client";

import { useEffect, useState } from "react";
import { useAuthGuard } from "@/lib/use-auth-guard";
import { useBoostMutation } from "@/lib/api/use-startups-query";
import type { Startup } from "@/lib/startup/profile";

/**
 * Shared boost behavior for the boost button / counter: auth guard, mutation,
 * pending state, and the brief "boost-animate" trigger. Reads boosted/count from
 * the passed startup after the engagement queries refresh.
 */
export function useBoostAction(
  startup: Pick<Startup, "id" | "has_boosted" | "boost_count">,
) {
  const requireAuth = useAuthGuard();
  const boostMutation = useBoostMutation();
  const [isAnimating, setIsAnimating] = useState(false);

  const boosted = startup.has_boosted ?? false;
  const count = startup.boost_count ?? 0;

  useEffect(() => {
    if (!isAnimating) return;
    const timer = setTimeout(() => setIsAnimating(false), 700);
    return () => clearTimeout(timer);
  }, [isAnimating]);

  function boost() {
    if (boosted || boostMutation.isPending || !requireAuth()) return;
    boostMutation.mutate(startup.id, { onSuccess: () => setIsAnimating(true) });
  }

  return {
    boosted,
    count,
    isPending: boostMutation.isPending,
    isAnimating,
    boost,
  };
}
