"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getNhost } from "../nhost";
import { useUser } from "../user";
import {
  MyInstagramRequestDocument,
  RequestInstagramVerificationDocument,
} from "./generated";
import { ownerKey } from "./owned-profile";
import { request } from "./request";

export function useInstagramVerification(id: string, instagram: string) {
  const { user } = useUser();
  const cache = useQueryClient();
  const queryKey = ["instagram-request", user?.id, id, instagram];
  const pending = useQuery({
    queryKey,
    enabled: !!user,
    gcTime: 0,
    refetchInterval: (query) => (query.state.data ? 30000 : false),
    queryFn: async () => {
      const { body } = await request(
        await getNhost(),
        MyInstagramRequestDocument,
        { id },
      );
      if (!body.data) throw Error("Could not load Instagram request");
      const row = body.data.pending_instagram_requests[0];
      if (!row && cache.getQueryData(queryKey)) {
        // A reviewer may have approved the badge in another session.
        await cache.invalidateQueries({ queryKey: ownerKey(user?.id) });
      }
      return row?.instagram === instagram ? row : null;
    },
  });
  const start = useMutation({
    gcTime: 0,
    retry: false,
    mutationFn: async () => {
      const { body } = await request(
        await getNhost(),
        RequestInstagramVerificationDocument,
        { id, instagram },
      );
      const row = body.data?.request_instagram_verification[0];
      if (!row?.code || row.instagram !== instagram)
        throw Error("Request unavailable");
      return row;
    },
    onSuccess: async (row) => {
      await cache.cancelQueries({ queryKey });
      cache.setQueryData(queryKey, row);
      await cache.invalidateQueries({ queryKey: ["admin-directory"] });
    },
  });
  return { pending, start };
}
