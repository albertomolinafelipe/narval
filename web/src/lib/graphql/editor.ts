"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { refreshPublishedProfile } from "../api/use-startups-query";
import { getNhost } from "../nhost";
import { request } from "./request";
import { parseProfile, profilePatch } from "../startup/profile";
import type { UpdateStartupRequest } from "../api/gen";
import { useUser } from "../user/use-user";
import {
  CreateProfileDocument,
  EditProfileDocument,
  type ProfileFieldsFragment,
  type EditProfileMutationVariables,
} from "./generated";

import { ownerKey } from "./owned-profile";

function useSaveProfile<T>(
  write: (input: T) => Promise<ProfileFieldsFragment | null | undefined>,
) {
  const { user } = useUser();
  const cache = useQueryClient();
  return useMutation({
    scope: { id: `profile:${user?.id}` },
    retry: false,
    mutationFn: async (input: T) => {
      const result = await write(input);
      if (!result || result.owner_id !== user?.id)
        throw new Error("You do not own this profile");
      return parseProfile(result);
    },
    onSuccess: async (profile) => {
      const queryKey = ownerKey(profile.owner_id);
      await cache.cancelQueries({ queryKey });
      cache.setQueryData(queryKey, profile);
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

async function edit(id: string, patch: EditProfileMutationVariables["patch"]) {
  const nhost = await getNhost();
  const { body } = await request(nhost, EditProfileDocument, {
    id,
    patch,
  });
  return body.data?.update_startups_by_pk;
}

export function useUpdateStartupMutation(id: string) {
  return useSaveProfile((input: UpdateStartupRequest) =>
    edit(id, profilePatch(input)),
  );
}

export type StartupImageKind = "logo" | "banner";
export function useStartupImageMutation(id: string) {
  return useSaveProfile(
    async ({ kind, blob }: { kind: StartupImageKind; blob: Blob | null }) => {
      const value = blob ? await uploadProfileImage(blob) : null;
      return edit(
        id,
        kind === "logo" ? { logo_url: value } : { banner_image: value },
      );
    },
  );
}

export async function uploadProfileImage(blob: Blob) {
  if (blob.type !== "image/jpeg" || blob.size > 5242880 || !blob.size)
    throw new Error("Choose a JPEG of 5 MB or less");
  const nhost = await getNhost();
  const { body } = await nhost.storage.uploadFiles({
    "bucket-id": "profiles",
    "file[]": [new File([blob], "profile.jpg", { type: blob.type })],
  });
  const file = body.processedFiles[0];
  if (!file?.id) throw new Error("Image upload failed");
  return `nhost://${file.id}`;
}
