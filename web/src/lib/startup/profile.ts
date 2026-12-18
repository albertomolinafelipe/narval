import { z } from "zod";
import { zFounder, zStartup, zUpdateStartupRequest } from "../api/gen/zod.gen";
import type { UpdateStartupRequest } from "../api/gen";
import type {
  EditProfileMutationVariables,
  ProfileFieldsFragment,
} from "../graphql/generated";

const profile = zStartup.extend({
  owner_id: z.string().default(""),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }).optional(),
});

export function parseProfile({
  boost_count,
  ...fields
}: ProfileFieldsFragment) {
  return profile.parse({
    ...Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== null),
    ),
    boost_count: boost_count?.total ?? 0,
  });
}

const reference = z
  .string()
  .startsWith("nhost://")
  .refine((value) => z.uuid().safeParse(value.slice(8)).success);
const founder = zFounder.extend({
  photo_url: reference.or(z.literal("")).optional(),
});

export function profilePatch(
  input: UpdateStartupRequest,
): EditProfileMutationVariables["patch"] {
  const { founders, gallery, ...fields } = zUpdateStartupRequest
    .strict()
    .parse(input);
  return {
    ...fields,
    ...(founders !== undefined && {
      founders: z.array(founder).max(5).parse(JSON.parse(founders)),
    }),
    ...(gallery !== undefined && {
      gallery: JSON.stringify(
        z.array(reference).max(4).parse(JSON.parse(gallery)),
      ),
    }),
  };
}
