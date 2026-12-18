// @vitest-environment node
import { expect, it, vi } from "vitest";
import { getStartupById, listPublicStartups } from "./startups";

it.runIf(process.env.TEST_LOCAL_NHOST === "1")(
  "resolves published profiles and their storage URLs on local Nhost",
  async () => {
    vi.stubEnv(
      "NHOST_GRAPHQL_URL",
      "http://local.graphql.local.nhost.run:1337/v1",
    );
    vi.stubEnv(
      "NHOST_STORAGE_URL",
      "http://local.storage.local.nhost.run:1337/v1",
    );
    const profiles = await listPublicStartups();
    expect(profiles.length).toBeGreaterThan(0);
    for (const profile of profiles) {
      expect(profile.profile_setup).toBe(true);
      expect(await getStartupById(profile.id)).toEqual(profile);
      if (profile.verified && profile.verified_domain) {
        expect(await getStartupById(profile.verified_domain)).toEqual(profile);
      }
      const links = [
        profile.logo_url,
        profile.banner_image,
        ...(profile.founders ?? []).map((f) => f.photo_url),
        ...JSON.parse(profile.gallery || "[]"),
      ];
      for (const link of links.filter(Boolean)) {
        expect(link).toMatch(
          /^http:\/\/local\.storage\.local\.nhost\.run:1337\/v1\/files\//,
        );
        const image = await fetch(link);
        expect(image.ok).toBe(true);
        expect(image.headers.get("content-type")).toMatch(/^image\//);
        await image.body?.cancel();
      }
    }
  },
  30000,
);
