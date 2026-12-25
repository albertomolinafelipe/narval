"use client";

import {
  queryOptions,
  useQuery,
  type QueryClient,
} from "@tanstack/react-query";
import { useEngagement } from "../graphql/engagement";
import {
  earlyAdopterProgress,
  getStartupById,
  listPublicStartups,
} from "./startups";
import type { Startup } from "../startup/profile";
export { useBoostMutation, useFavoriteMutation } from "../graphql/engagement";

type SortOrder = "recent" | "trending";
const detailKey = (id: string) => ["startups", "detail", id] as const;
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

const earlyAdopterQuery = queryOptions({
  queryKey: ["startups", "early-adopter-progress"],
  queryFn: earlyAdopterProgress,
});

export function useEarlyAdopterProgress() {
  return useQuery(earlyAdopterQuery);
}

export const directoryQuery = queryOptions<Startup[]>({
  queryKey: ["startups", "list"],
  queryFn: () => listPublicStartups(),
});

class ProfileNotFound extends Error {}

function detailQuery(id: string) {
  return queryOptions({
    queryKey: detailKey(id),
    queryFn: async (): Promise<Startup> => {
      const startup = await getStartupById(id);
      if (!startup) throw new ProfileNotFound("Startup not found");
      return startup;
    },
  });
}

// The editor has a disabled detail observer, and the directory may be unmounted.
// Invalidating active queries alone leaves both showing pre-edit data on return.
export async function refreshPublishedProfile(
  cache: QueryClient,
  id: string,
  published: boolean | "unknown",
) {
  const detail = detailQuery(id);
  const list = directoryQuery.queryKey;
  await Promise.all([
    cache.cancelQueries({ queryKey: detail.queryKey }),
    cache.cancelQueries({ queryKey: list }),
  ]);
  function removeProfile() {
    cache.removeQueries({ queryKey: detail.queryKey });
    cache.setQueryData(list, (rows) =>
      rows?.some((row) => row.id === id)
        ? rows.filter((row) => row.id !== id)
        : undefined,
    );
  }
  if (!published) return removeProfile();
  void cache.invalidateQueries({ queryKey: earlyAdopterQuery.queryKey });
  try {
    // Use the anonymous read, not the owner response: it resolves media URLs
    // and guarantees no private data can enter either public cache.
    const fresh = await cache.fetchQuery({ ...detail, staleTime: 0 });
    cache.setQueryData(list, (rows) => {
      if (!rows) return undefined;
      return rows.some((row) => row.id === id)
        ? rows.map((row) => (row.id === id ? fresh : row))
        : [fresh, ...rows];
    });
  } catch (error) {
    // Admin mutations do not return publication state. A private profile
    // is absent from the anonymous read; keep unrelated directory rows.
    if (published === "unknown" && error instanceof ProfileNotFound)
      return removeProfile();
    // The write already succeeded. Drop stale results and retry on navigation
    // rather than reporting a failed save or reusing the old profile.
    await Promise.all([
      cache.resetQueries({ queryKey: detail.queryKey }),
      cache.resetQueries({ queryKey: list }),
    ]);
  }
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
    ...directoryQuery,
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

export function useStartupQuery(
  id: string,
  placeholderData?: Startup,
  enabled = true,
) {
  const personalize = usePersonalize();
  return useQuery({
    ...detailQuery(id),
    enabled: enabled && !!id,
    placeholderData,
    select: personalize,
  });
}
