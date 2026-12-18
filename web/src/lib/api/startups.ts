import { z } from "zod";
import { zStartup } from "./gen/zod.gen";
import { galleryUrls, mediaUrl } from "../startup/media";

const fields = `id name owner_id profile_setup claimed verified verified_domain
  instagram_verified tagline description about video_url milestones website
  logo_url stage industry team_size location founded_year tech_stack banner_image
  product_links gallery product_status features founders linkedin twitter github
  instagram is_raising current_round funding_ask funding_use is_hiring open_roles
  contributing_text contact_general contact_funding contact_talent created_at updated_at`;

const row = zStartup.extend({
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

export async function listPublicStartups(filter = {}) {
  const endpoint = process.env.NHOST_GRAPHQL_URL;
  if (!endpoint) throw new Error("NHOST_GRAPHQL_URL is required");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `query Directory($filter: startups_bool_exp!) {
        startups(where: {profile_setup: {_eq: true}, _and: [$filter]}, order_by: {created_at: desc}) { ${fields} }
      }`,
      variables: { filter },
    }),
  });
  if (!response.ok)
    throw new Error(`Directory request failed: ${response.status}`);
  const { data, errors } = await response.json();
  if (errors?.length || !Array.isArray(data?.startups)) {
    throw new Error("Directory query failed");
  }
  return data.startups.map((record: Record<string, unknown>) =>
    row.parse(
      Object.fromEntries(
        Object.entries(record).filter(([, value]) => value !== null),
      ),
    ),
  ) as z.infer<typeof row>[];
}

export async function getStartupById(id: string) {
  const filter = z.uuid().safeParse(id).success
    ? { id: { _eq: id } }
    : { verified: { _eq: true }, verified_domain: { _eq: id.toLowerCase() } };
  const [startup] = await listPublicStartups(filter);
  return startup ?? null;
}
