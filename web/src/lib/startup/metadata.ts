import type { Metadata } from "next";
import { SITE_IMAGE, SITE_NAME } from "@/lib/site";
import { startupPath } from "@/lib/startup-url";
import type { Startup } from "./profile";

export function startupMetadata(startup: Startup | null): Metadata {
  if (!startup) return { title: "Startup not found" };

  const facts = [startup.stage, startup.industry, startup.location]
    .filter(Boolean)
    .join(" · ");
  const asks = [
    startup.is_hiring && "Need crew",
    startup.is_raising && "Raising",
  ]
    .filter(Boolean)
    .join(" · ");
  const description =
    [startup.tagline, facts, asks].filter(Boolean).join(" — ") ||
    `${startup.name} on ${SITE_NAME}.`;
  const canonical = startupPath(startup);
  const preview = {
    title: `${startup.name} · ${SITE_NAME}`,
    description,
    images: [
      {
        ...SITE_IMAGE,
        url: `/api/share/${startup.id}?v=${encodeURIComponent(startup.updated_at ?? startup.created_at)}`,
        alt: `${startup.name} on ${SITE_NAME}`,
      },
    ],
  };

  return {
    title: startup.name,
    description,
    alternates: { canonical },
    openGraph: {
      ...preview,
      type: "profile",
      siteName: SITE_NAME,
      url: canonical,
    },
    twitter: { ...preview, card: "summary_large_image" },
  };
}
