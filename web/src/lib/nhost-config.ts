import { z } from "zod";

const services = z.object({
  authUrl: z.url(),
  graphqlUrl: z.url(),
  storageUrl: z.url(),
});

let config: Promise<z.infer<typeof services>> | undefined;

export function serviceUrls() {
  if (process.env.NHOST_GRAPHQL_URL) {
    return Promise.resolve({
      authUrl: process.env.NHOST_AUTH_URL,
      graphqlUrl: process.env.NHOST_GRAPHQL_URL,
      storageUrl: process.env.NHOST_STORAGE_URL,
    });
  }
  if (typeof window === "undefined")
    throw new Error("NHOST_GRAPHQL_URL is required");
  return (config ??= fetch("/api/nhost")
    .then(async (response) => {
      if (!response.ok) throw new Error("Nhost configuration unavailable");
      return services.parse(await response.json());
    })
    .catch((error) => {
      config = undefined;
      throw error;
    }));
}
