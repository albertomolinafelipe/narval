"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEngagement } from "../graphql/engagement";
import { getStartupById, listPublicStartups } from "./startups";
import {
  deleteStartupBanner,
  deleteStartupLogo,
  updateStartup,
  uploadStartupBanner,
  uploadStartupLogo,
} from "./gen";
import type { Startup, UpdateStartupRequest } from "./gen";
import { unwrap } from "./unwrap";
export { useBoostMutation, useFavoriteMutation } from "../graphql/engagement";

export type StartupImageKind = "logo" | "banner";
type SortOrder = "recent" | "trending";
const detailKey = (id: string) => ["startups", "detail", id] as const;
function invalidateLists(client: ReturnType<typeof useQueryClient>) {
  return client.invalidateQueries({ queryKey: ["startups"] });
}
// Newest first — the server's default order and the `recent` sort.
function createdDesc(a: Startup, b: Startup): number {
  return (
    new Date(b.created_at ?? 0).getTime() -
    new Date(a.created_at ?? 0).getTime()
  );
}

// Sorting is done client-side over the already-fetched list; the server's
// `?sort=` param is left in the API but no longer sent. `trending` ranks by
// active boosts, falling back to recency for ties.
function sortStartups(list: Startup[], sort: SortOrder): Startup[] {
  const copy = [...list];
  if (sort === "trending") {
    copy.sort(
      (a, b) =>
        (b.boost_count ?? 0) - (a.boost_count ?? 0) || createdDesc(a, b),
    );
  } else {
    copy.sort(createdDesc);
  }
  return copy;
}
function usePersonalize() {
  const { data } = useEngagement();
  return (startup: Startup): Startup => ({
    ...startup,
    is_favorited: data?.favorites.has(startup.id) ?? false,
    has_boosted: data?.boosts.has(startup.id) ?? false,
  });
}

export function useStartupsQuery(
  options: {
    favorited?: boolean;
    sort?: SortOrder;
    refetchOnMount?: boolean | "always";
  } = {},
) {
  const personalize = usePersonalize();
  return useQuery({
    queryKey: ["startups", "list"],
    queryFn: () => listPublicStartups(),
    refetchOnMount: options.refetchOnMount,
    select: (rows) => {
      const list = rows.map(personalize);
      return sortStartups(
        options.favorited ? list.filter((s) => s.is_favorited) : list,
        options.sort ?? "recent",
      );
    },
  });
}

export function useStartupQuery(id: string, placeholderData?: Startup) {
  const personalize = usePersonalize();
  return useQuery({
    queryKey: detailKey(id),
    queryFn: async (): Promise<Startup> => {
      const startup = await getStartupById(id);
      if (!startup) throw new Error("Startup not found");
      return startup;
    },
    enabled: !!id,
    placeholderData,
    select: personalize,
  });
}
/**
 * Mutation hook for partially updating a startup (in-place editing). Sends only
 * the changed fields; on success updates the detail cache with the returned
 * startup and refreshes the lists. Owner enforcement is server-side.
 */
export function useUpdateStartupMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patch: UpdateStartupRequest) =>
      unwrap(updateStartup({ path: { id }, body: patch })),
    onSuccess: (updated) => {
      queryClient.setQueryData(detailKey(id), updated);
      invalidateLists(queryClient);
    },
  });
}

/**
 * Mutation hook for a startup's logo/banner: upload a cropped blob or remove
 * it. On success updates the detail cache and refreshes the lists so avatars
 * elsewhere reflect the change. Owner enforcement is server-side.
 */
export function useStartupImageMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      kind,
      blob,
    }: {
      kind: StartupImageKind;
      blob: Blob | null;
    }) => {
      if (!blob) {
        return unwrap(
          kind === "logo"
            ? deleteStartupLogo({ path: { id } })
            : deleteStartupBanner({ path: { id } }),
        );
      }
      // Wrap in a File so the multipart part carries a filename — Go's
      // FormFile() ignores nameless parts.
      const file = new File([blob], `${kind}.jpg`, {
        type: blob.type || "image/jpeg",
      });
      return unwrap(
        kind === "logo"
          ? uploadStartupLogo({ path: { id }, body: { logo: file } })
          : uploadStartupBanner({ path: { id }, body: { banner: file } }),
      );
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(detailKey(id), updated);
      invalidateLists(queryClient);
    },
  });
}
