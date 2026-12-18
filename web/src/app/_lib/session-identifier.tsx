"use client";

import { useUser } from "@/lib/user";
import { useEffect } from "react";
import { identifySession } from "@/lib/analytics";

/**
 * Component that identifies the current user session with Umami analytics
 * Uses the Nhost user ID as the distinct session identifier
 */
export default function SessionIdentifier() {
  const { user, authenticated } = useUser();

  useEffect(() => {
    if (authenticated && user?.id) {
      identifySession(user.id);
    }
  }, [user, authenticated]);

  return null;
}
