"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { refreshPublishedProfile } from "../api/use-startups-query";
import { getNhost } from "../nhost";
import { request } from "./request";
import { parseProfile, profilePatch } from "../startup/profile";
import type { StartupPatch } from "../startup/profile";
import { useUser } from "../user/use-user";
import {
  CreateProfileDocument,
  EditProfileDocument,
  EditUnclaimedDocument,
  VerifyStartupDomainDocument,
  type ProfileFieldsFragment,
  type EditProfileMutationVariables,
} from "./generated";

import { ownerKey, unclaimedKey } from "./owned-profile";

function useSaveProfile<T>(
  write: (input: T) => Promise<ProfileFieldsFragment | null | undefined>,
  unclaimedId?: string,
) {
  const { user } = useUser();
  const cache = useQueryClient();
  return useMutation({
    scope: { id: `profile:${user?.id}` },
    retry: false,
    mutationFn: async (input: T) => {
      const result = await write(input);
      if (unclaimedId) {
        if (
          !user?.is_admin ||
          result?.id !== unclaimedId ||
          result.claimed ||
          !result.profile_setup
        ) {
          await cache.invalidateQueries({
            queryKey: unclaimedKey(user?.id, unclaimedId),
          });
          throw new Error(
            "This startup is no longer available for admin editing.",
          );
        }
      } else if (!result || result.owner_id !== user?.id || !result.claimed) {
        throw new Error("You do not own this profile");
      }
      return parseProfile(result);
    },
    onSuccess: async (profile) => {
      const queryKey = unclaimedId
        ? unclaimedKey(user?.id, unclaimedId)
        : ownerKey(profile.owner_id);
      await cache.cancelQueries({ queryKey });
      cache.setQueryData(queryKey, profile);
      if (profile.profile_setup)
        await cache.invalidateQueries({ queryKey: ["admin-directory"] });
      await refreshPublishedProfile(cache, profile.id, !!profile.profile_setup);
    },
  });
}

export function useCreateProfile() {
  return useSaveProfile(async (name: string) => {
    const nhost = await getNhost();
    const { body } = await request(nhost, CreateProfileDocument, {
      name,
    });
    return body.data?.insert_startups_one;
  });
}

export function useVerifyStartupDomain(id: string) {
  return useSaveProfile(async (website: string) => {
    const nhost = await getNhost();
    const { body } = await request(nhost, VerifyStartupDomainDocument, {
      id,
      website,
    });
    const profile = body.data?.verify_startup_domain[0];
    if (!profile?.verified || profile.id !== id)
      throw new Error("Domain verification failed");
    return profile;
  });
}

async function edit(
  id: string,
  { media, ...patch }: EditProfileMutationVariables["patch"],
  unclaimed: boolean,
) {
  const nhost = await getNhost();
  // JSONB concatenation replaces just the edited sections, never stale siblings.
  const variables = {
    id,
    patch,
    ...(media !== undefined && { append: { media } }),
  };
  if (unclaimed) {
    const { body } = await request(nhost, EditUnclaimedDocument, variables);
    return body.data?.update_startups?.returning[0];
  }
  const { body } = await request(nhost, EditProfileDocument, variables);
  return body.data?.update_startups_by_pk;
}

export function useUpdateStartupMutation(id: string, unclaimed = false) {
  return useSaveProfile(
    (input: StartupPatch) => edit(id, profilePatch(input), unclaimed),
    unclaimed ? id : undefined,
  );
}

export type StartupImageKind = "logo" | "banner";
export function useStartupImageMutation(id: string, unclaimed = false) {
  return useSaveProfile(
    async ({ kind, blob }: { kind: StartupImageKind; blob: Blob | null }) => {
      const value = blob ? await uploadProfileImage(id, blob) : null;
      return edit(id, { media: { [kind]: value } }, unclaimed);
    },
    unclaimed ? id : undefined,
  );
}

export async function uploadProfileImage(startupId: string, blob: Blob) {
  if (blob.type !== "image/jpeg" || blob.size > 5242880 || !blob.size)
    throw new Error("Choose a JPEG of 5 MB or less");
  const nhost = await getNhost();
  const { body } = await nhost.storage.uploadFiles({
    "bucket-id": "profiles",
    "file[]": [new File([blob], `${startupId}.jpg`, { type: blob.type })],
  });
  const file = body.processedFiles[0];
  if (!file?.id) throw new Error("Image upload failed");
  return file.id;
}
