import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Owner-only and one-time routes: nothing to index, and /claim carries a
      // token that must not end up in a search result.
      disallow: [
        "/admin",
        "/auth",
        "/claim",
        "/api",
        "/startups/new",
        "/startups/in/*/edit",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
