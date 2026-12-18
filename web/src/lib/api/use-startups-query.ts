"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import { useEngagement } from "../graphql/engagement";
import { getStartupById, listPublicStartups } from "./startups";
import type { Startup } from "./gen";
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

export const directoryQuery = queryOptions({
  queryKey: ["startups", "list"],
  queryFn: () => listPublicStartups(),
});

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
    queryKey: detailKey(id),
    queryFn: async (): Promise<Startup> => {
      const startup = await getStartupById(id);
      if (!startup) throw new Error("Startup not found");
      return startup;
    },
    enabled: enabled && !!id,
    placeholderData,
    select: personalize,
  });
}
