"use client";

import { useQuery } from "@tanstack/react-query";
import { serviceUrls } from "../nhost-config";
import { mediaResolver, profileFileId } from "./media";

export function useProfileImage(reference?: string) {
  const local = profileFileId(reference);
  const { data } = useQuery({
    queryKey: ["service-urls"],
    queryFn: serviceUrls,
    enabled: !!local,
    staleTime: Infinity,
  });
  if (!local || !reference) return reference;
  return data ? mediaResolver(data.storageUrl).mediaUrl(reference) : undefined;
}
