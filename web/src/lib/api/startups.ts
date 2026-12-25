import { z } from "zod";
import { mediaResolver } from "../startup/media";
import {
  EARLY_ADOPTER_LIMIT,
  parseProfile,
  type Startup,
} from "../startup/profile";
import { serviceUrls } from "../nhost-config";
import {
  DirectoryDocument,
  EarlyAdopterProgressDocument,
  type DirectoryQueryVariables,
} from "../graphql/generated";
import { publicQuery } from "../graphql/public";

export async function earlyAdopterProgress() {
  const { early_adopter_progress } = await publicQuery(
    EarlyAdopterProgressDocument,
    {},
  );
  return z
    .int()
    .min(0)
    .max(EARLY_ADOPTER_LIMIT)
    .parse(early_adopter_progress[0]?.issued);
}

export async function listPublicStartups(
  filter: DirectoryQueryVariables["filter"] = {},
) {
  const { mediaUrl, galleryUrls } = mediaResolver(
    (await serviceUrls()).storageUrl,
  );
  const { startups } = await publicQuery(DirectoryDocument, { filter });
  return startups.map((record) => {
    const startup = parseProfile(record);
    return {
      ...startup,
      logo_url: startup.logo_url && mediaUrl(startup.logo_url),
      banner_image: startup.banner_image && mediaUrl(startup.banner_image),
      gallery: startup.gallery && galleryUrls(startup.gallery),
      founders: startup.founders?.map((founder) => ({
        ...founder,
        photo_url: founder.photo_url && mediaUrl(founder.photo_url),
      })),
    };
  });
}

export async function getStartupById(id: string): Promise<Startup | null> {
  const filter = z.uuid().safeParse(id).success
    ? { id: { _eq: id } }
    : { verified: { _eq: true }, verified_domain: { _eq: id.toLowerCase() } };
  const [startup] = await listPublicStartups(filter);
  return startup ?? null;
}
