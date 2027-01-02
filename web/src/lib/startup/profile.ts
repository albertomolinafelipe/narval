import { profileMedia } from "./media";
import { z } from "zod";
import { structuredFields, productStatus } from "./structured";
import {
  FUNDING_ROUNDS,
  INDUSTRIES,
  STAGES,
  ROLE_AREAS,
  ROLE_PLACES,
  ROLE_COMMITMENTS,
} from "../enums";
import type {
  EditProfileMutationVariables,
  ProfileFieldsFragment,
} from "../graphql/generated";

const roleLines = z.array(z.string().trim().min(1)).max(6);

export const openRole = z.object({
  title: z.string().trim().min(1),
  area: z.enum(ROLE_AREAS).optional(),
  commitment: z.enum(ROLE_COMMITMENTS).optional(),
  place: z.enum(ROLE_PLACES).optional(),
  // What a candidate reads before deciding to write. All optional: a startup
  // that only names the title is still listed, it just says less.
  summary: z.string().trim().max(600).optional(),
  duties: roleLines.optional(),
  wants: roleLines.optional(),
  /** Free text, because a range, a single figure and "to agree" all occur. */
  salary: z.string().trim().max(60).optional(),
  reports_to: z.string().trim().max(60).optional(),
  start: z.string().trim().max(60).optional(),
});
export type OpenRole = z.infer<typeof openRole>;
export type RoleArea = (typeof ROLE_AREAS)[number];
export type RolePlace = (typeof ROLE_PLACES)[number];
export type RoleCommitment = (typeof ROLE_COMMITMENTS)[number];
export type FundingRound = (typeof FUNDING_ROUNDS)[number];

const founder = z.object({
  id: z.uuid(),
  name: z.string(),
  photo_url: z.string().optional(),
  linkedin: z.string().optional(),
});
export type Founder = z.infer<typeof founder>;

// Read and write contracts share the editable fields. Keep owner, badge and
// storage columns out of arbitrary patches; uploads have a dedicated mutation.
const editable = z.strictObject({
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  about: z.string(),
  video_url: z.string(),
  milestones: z.string(),
  website: z.string(),
  stage: z.enum(STAGES),
  industry: z.enum(INDUSTRIES),
  team_size: z.int(),
  location: z.string(),
  founded_year: z.int(),
  tech_stack: z.string(),
  product_links: z.string(),
  gallery: z.string(),
  product_status: z.string(),
  features: z.string(),
  linkedin: z.string(),
  twitter: z.string(),
  github: z.string(),
  instagram: z.string(),
  is_raising: z.boolean(),
  current_round: z.enum(FUNDING_ROUNDS),
  funding_ask: z.string(),
  funding_use: z.string(),
  has_pitch_deck: z.boolean(),
  has_financials: z.boolean(),
  is_hiring: z.boolean(),
  open_roles: z.string(),
  contributing_text: z.string(),
  contact_general: z.string(),
  contact_funding: z.string(),
  contact_talent: z.string(),
  profile_setup: z.boolean(),
});

const patch = editable
  .extend({
    name: z.string().min(2).max(100),
    tagline: z.string().max(160),
    description: z.string().max(1000),
    about: z.string().max(5000),
    video_url: z.string().max(500),
    milestones: z.string().max(20000),
    product_status: productStatus.or(z.literal("")),
    features: z.string().max(4000),
    founders: z.string(),
  })
  .partial();
export type StartupPatch = z.infer<typeof patch>;

export const EARLY_ADOPTER_LIMIT = 50;

const profile = z.object({
  ...editable.partial().shape,
  id: z.uuid(),
  name: z.string(),
  owner_id: z.string().default(""),
  logo_url: z.string().optional(),
  banner_image: z.string().optional(),
  founders: z.array(founder).optional(),
  early_adopter: z.int().min(1).max(EARLY_ADOPTER_LIMIT).optional(),
  verified: z.boolean().optional(),
  verified_domain: z.string().optional(),
  instagram_verified: z.boolean().optional(),
  claimed: z.boolean().optional(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).optional(),
  boost_count: z.int().optional(),
  is_favorited: z.boolean().optional(),
  has_boosted: z.boolean().optional(),
});
export type Startup = z.infer<typeof profile>;

export function parseProfile({
  boost_count,
  early_adopter,
  media,
  founders,
  ...fields
}: ProfileFieldsFragment) {
  const files = profileMedia.parse(media);
  const people = z
    .array(founder.omit({ photo_url: true }))
    .max(5)
    .parse(founders);
  return profile.parse({
    logo_url: files.logo ?? undefined,
    banner_image: files.banner ?? undefined,
    gallery: JSON.stringify(files.gallery),
    founders: people.map((person) => ({
      ...person,
      photo_url: files.founders[person.id],
    })),
    ...Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== null),
    ),
    early_adopter: early_adopter?.position ?? undefined,
    boost_count: boost_count?.total ?? 0,
  });
}

const reference = z.uuid();
const founderEdit = founder.extend({
  photo_url: reference.or(z.literal("")).optional(),
});

export function profilePatch(
  input: StartupPatch,
): EditProfileMutationVariables["patch"] {
  const { founders, gallery, ...fields } = patch.parse(input);
  if (fields.open_roles?.trimStart().startsWith("[")) {
    z.array(openRole).parse(JSON.parse(fields.open_roles));
  }
  for (const key of ["features", "milestones", "product_links"] as const) {
    const raw = fields[key];
    if (raw) structuredFields[key].parse(JSON.parse(raw));
  }
  const media: Partial<z.infer<typeof profileMedia>> = {};
  if (gallery !== undefined)
    media.gallery = profileMedia.shape.gallery.parse(JSON.parse(gallery));
  if (founders !== undefined) {
    const people = z.array(founderEdit).max(5).parse(JSON.parse(founders));
    const photos: Record<string, string> = {};
    const rows = people.map(({ photo_url, ...person }) => {
      if (photo_url) photos[person.id] = photo_url;
      return person;
    });
    if (new Set(rows.map((p) => p.id)).size !== rows.length)
      throw new Error("Duplicate founder ID");
    return { ...fields, founders: rows, media: { ...media, founders: photos } };
  }
  return gallery === undefined ? fields : { ...fields, media };
}
