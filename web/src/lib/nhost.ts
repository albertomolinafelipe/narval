"use client";

import { createClient, type NhostClient } from "@nhost/nhost-js";
import { serviceUrls } from "./nhost-config";

let client: Promise<NhostClient> | undefined;

// Read public service URLs at runtime so one image works across environments.
export function getNhost() {
  return (client ??= serviceUrls()
    .then((options) => createClient(options))
    .catch((error) => {
      client = undefined;
      throw error;
    }));
}

export async function signOut() {
  const nhost = await getNhost();
  const session = nhost.getUserSession();
  if (!session) return;
  try {
    await nhost.auth.signOut({ refreshToken: session.refreshToken });
  } finally {
    nhost.clearSession();
  }
}
