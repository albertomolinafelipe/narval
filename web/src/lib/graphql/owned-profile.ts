"use client";
import { useQuery } from "@tanstack/react-query";
import { getNhost } from "../nhost";
import { request } from "./request";
import { parseProfile } from "../startup/profile";
import { MyProfileDocument } from "./generated";
export const ownerKey = (id?: string) => ["owned-profile", id] as const;

export function useOwnedProfile(owner?: string) {
  return useQuery({
    queryKey: ownerKey(owner),
    enabled: !!owner,
    gcTime: 0,
    queryFn: async () => {
      if (!owner) return null;
      const nhost = await getNhost();
      const { body } = await request(nhost, MyProfileDocument, {
        owner,
      });
      if (!body.data) throw new Error("Unable to load your profile");
      const [profile] = body.data.startups;
      return profile ? parseProfile(profile) : null;
    },
  });
}
