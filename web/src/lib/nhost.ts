"use client";

import { createClient, type NhostClient } from "@nhost/nhost-js";

let client: Promise<NhostClient> | undefined;

// Read public service URLs at runtime so one image works across environments.
export function getNhost() {
  return (client ??= fetch("/api/nhost")
    .then(async (response) => {
      if (!response.ok) throw new Error("Nhost configuration unavailable");
      const { authUrl, graphqlUrl, storageUrl } = await response.json();
      return createClient({ authUrl, graphqlUrl, storageUrl });
    })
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
