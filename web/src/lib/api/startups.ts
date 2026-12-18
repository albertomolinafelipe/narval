import { z } from "zod";
import { zStartup } from "./gen/zod.gen";
import { mediaResolver } from "../startup/media";
import { serviceUrls } from "../nhost-config";

import {
  DirectoryDocument,
  type DirectoryQueryVariables,
} from "../graphql/generated";
import { publicQuery } from "../graphql/public";

function directorySchema(storageUrl?: string) {
  const { mediaUrl, galleryUrls } = mediaResolver(storageUrl);
  return zStartup.extend({
    owner_id: z.string().default(""),
    logo_url: z.string().transform(mediaUrl).optional(),
    banner_image: z.string().transform(mediaUrl).optional(),
    gallery: z.string().transform(galleryUrls).optional(),
    founders: zStartup.shape.founders.transform((founders) =>
      founders?.map((founder) => ({
        ...founder,
        photo_url: founder.photo_url && mediaUrl(founder.photo_url),
      })),
    ),
    created_at: z.iso.datetime({ offset: true }),
    updated_at: z.iso.datetime({ offset: true }).optional(),
  });
}

export async function listPublicStartups(
  filter: DirectoryQueryVariables["filter"] = {},
) {
  const row = directorySchema((await serviceUrls()).storageUrl);
  const { startups } = await publicQuery(DirectoryDocument, { filter });
  return startups.map(({ boost_count, ...record }) =>
    row.parse({
      ...Object.fromEntries(
        Object.entries(record).filter(([, value]) => value !== null),
      ),
      boost_count: boost_count?.total ?? 0,
    }),
  );
}

export async function getStartupById(id: string) {
  const filter = z.uuid().safeParse(id).success
    ? { id: { _eq: id } }
    : { verified: { _eq: true }, verified_domain: { _eq: id.toLowerCase() } };
  const [startup] = await listPublicStartups(filter);
  return startup ?? null;
}
