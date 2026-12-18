"use client";

import { useStartupQuery } from "../api/use-startups-query";
import { useUser } from "./use-user";

export function useMyStartup() {
  const { user } = useUser();
  return useStartupQuery(user?.profile_id ?? "");
}
