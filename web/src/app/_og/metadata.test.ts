import { expect, it, vi } from "vitest";
import { startupMetadata } from "@/lib/startup/metadata";

// Next supplies image metadata for static imports; Vite only supplies the URL.
vi.mock("./narval.png", () => ({
  default: { src: "/_next/static/media/narval.png", width: 1200, height: 630 },
}));

const startup = {
  id: "b3411234-e784-48ff-aad1-43c145cb61e0",
  owner_id: "",
  created_at: "2026-01-01T00:00:00Z",
  name: "Acme",
  verified_domain: "acme.test",
};

it("shares the verified profile's pitch and canonical URL with its startup card", () => {
  const metadata = startupMetadata({
    ...startup,
    verified: true,
    tagline: "Build faster",
    stage: "seed",
    location: "Madrid",
    is_hiring: true,
    is_raising: true,
    logo_url: "https://untrusted.test/logo.png",
  });
  const preview = {
    title: "Acme · Narval",
    description: "Build faster — seed · Madrid — Need crew · Raising",
    images: [
      {
        url: `/api/share/${startup.id}?v=2026-01-01T00%3A00%3A00Z`,
        width: 1200,
        height: 630,
      },
    ],
  };
  expect(metadata).toMatchObject({
    title: "Acme",
    description: preview.description,
    alternates: { canonical: "/startups/acme.test" },
    openGraph: { ...preview, type: "profile", url: "/startups/acme.test" },
    twitter: { ...preview, card: "summary_large_image" },
  });
});

it("uses the UUID and a fallback description for a sparse unverified profile", () => {
  expect(startupMetadata(startup)).toMatchObject({
    description: "Acme on Narval.",
    alternates: { canonical: `/startups/in/${startup.id}` },
    openGraph: { url: `/startups/in/${startup.id}` },
  });
});

it("does not provide profile metadata for missing public records", () => {
  expect(startupMetadata(null)).toEqual({ title: "Startup not found" });
});
