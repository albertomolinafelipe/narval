import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { startupPath } from "@/lib/startup-url";
import { listPublicStartups } from "@/lib/api/startups";

// Nhost endpoints are runtime Worker bindings, not build-time variables.
export const dynamic = "force-dynamic";

const paths = [
  "/",
  "/startups",
  "/map",
  "/awards",
  "/talent",
  "/raising",
  "/badges",
  "/about",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const startups = await listPublicStartups();
  return [
    ...paths.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...startups.map((startup) => ({
      url: `${SITE_URL}${startupPath(startup)}`,
      lastModified: startup.updated_at ?? startup.created_at,
    })),
  ];
}
