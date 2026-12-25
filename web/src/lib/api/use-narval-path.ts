"use client";

import { useQuery } from "@tanstack/react-query";
import { startupPath } from "../startup-url";
import { directoryQuery } from "./use-startups-query";

// The project website is not necessarily a verified profile alias.
export function useNarvalPath() {
  const { data } = useQuery({
    ...directoryQuery,
    select: (rows) => rows.find((row) => row.name === "Narval"),
  });
  return data ? startupPath(data) : "/startups";
}
