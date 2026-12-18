"use client";

import { useOwnedProfile } from "../graphql/owned-profile";
import { useUser } from "./use-user";

export function useMyStartup() {
  const { user } = useUser();
  return useOwnedProfile(user?.id);
}
