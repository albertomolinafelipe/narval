import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getNhost } from "../nhost";
import { request } from "./request";
import { useUser } from "../user/use-user";
import { trackBoost } from "../analytics";
import {
  BoostDocument,
  FavoriteDocument,
  MyEngagementDocument,
  UnfavoriteDocument,
} from "./generated";

const key = (id?: string) => ["engagement", id] as const;

export function useEngagement() {
  const { user } = useUser();
  return useQuery({
    queryKey: key(user?.id),
    enabled: !!user,
    queryFn: async () => {
      const nhost = await getNhost();
      const { body } = await request(nhost, MyEngagementDocument, {});
      if (!body.data) throw new Error("Unable to load engagement");
      return body.data;
    },
    select: (data) => ({
      favorites: new Set(data.favorites.map((f) => f.startup_id)),
      boosts: new Set(data.boosts.map((b) => b.startup_id)),
    }),
  });
}

export function useFavoriteMutation() {
  const client = useQueryClient();
  const { user } = useUser();
  return useMutation({
    retry: false,
    mutationFn: async ({
      id,
      isFavorited,
    }: {
      id: string;
      isFavorited: boolean;
    }) => {
      const nhost = await getNhost();
      if (isFavorited) await request(nhost, UnfavoriteDocument, { id });
      else await request(nhost, FavoriteDocument, { id });
    },
    onSettled: () => client.invalidateQueries({ queryKey: key(user?.id) }),
  });
}

export function useBoostMutation() {
  const client = useQueryClient();
  const { user } = useUser();
  return useMutation({
    retry: false,
    mutationFn: async (id: string) => {
      const nhost = await getNhost();
      await request(nhost, BoostDocument, { id });
    },
    onSuccess: (_, id) => trackBoost(id),
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: key(user?.id) }),
        client.invalidateQueries({ queryKey: ["startups"] }),
      ]),
  });
}
