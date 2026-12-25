"use client";
import { useQuery } from "@tanstack/react-query";
import { getNhost } from "../nhost";
import { request } from "./request";
import { parseProfile } from "../startup/profile";
import { DirectoryDocument, MyProfileDocument } from "./generated";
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

// Keep raw nhost:// references in the editor, separate from both the resolved
// public directory and the administrator's personal claimed profile.
export const unclaimedKey = (admin?: string, id?: string) =>
  ["unclaimed-editor", admin, id] as const;

export function useUnclaimedProfile(admin: string | undefined, id: string) {
  return useQuery({
    queryKey: unclaimedKey(admin, id),
    enabled: !!admin && !!id,
    gcTime: 0,
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () => {
      const { body } = await request(await getNhost(), DirectoryDocument, {
        filter: { id: { _eq: id }, claimed: { _eq: false } },
      });
      if (!body.data) throw new Error("Unable to load this profile");
      const [row] = body.data.startups;
      return row ? parseProfile(row) : null;
    },
  });
}
