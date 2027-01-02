import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** Boolean expression to compare columns of type "Boolean". All fields are combined with logical 'AND'. */
export type Boolean_Comparison_Exp = {
  _eq?: boolean | null | undefined;
  _gt?: boolean | null | undefined;
  _gte?: boolean | null | undefined;
  _in?: Array<boolean> | null | undefined;
  _is_null?: boolean | null | undefined;
  _lt?: boolean | null | undefined;
  _lte?: boolean | null | undefined;
  _neq?: boolean | null | undefined;
  _nin?: Array<boolean> | null | undefined;
};

/** Boolean expression to compare columns of type "Int". All fields are combined with logical 'AND'. */
export type Int_Comparison_Exp = {
  _eq?: number | null | undefined;
  _gt?: number | null | undefined;
  _gte?: number | null | undefined;
  _in?: Array<number> | null | undefined;
  _is_null?: boolean | null | undefined;
  _lt?: number | null | undefined;
  _lte?: number | null | undefined;
  _neq?: number | null | undefined;
  _nin?: Array<number> | null | undefined;
};

/** Boolean expression to compare columns of type "String". All fields are combined with logical 'AND'. */
export type String_Comparison_Exp = {
  _eq?: string | null | undefined;
  _gt?: string | null | undefined;
  _gte?: string | null | undefined;
  /** does the column match the given case-insensitive pattern */
  _ilike?: string | null | undefined;
  _in?: Array<string> | null | undefined;
  /** does the column match the given POSIX regular expression, case insensitive */
  _iregex?: string | null | undefined;
  _is_null?: boolean | null | undefined;
  /** does the column match the given pattern */
  _like?: string | null | undefined;
  _lt?: string | null | undefined;
  _lte?: string | null | undefined;
  _neq?: string | null | undefined;
  /** does the column NOT match the given case-insensitive pattern */
  _nilike?: string | null | undefined;
  _nin?: Array<string> | null | undefined;
  /** does the column NOT match the given POSIX regular expression, case insensitive */
  _niregex?: string | null | undefined;
  /** does the column NOT match the given pattern */
  _nlike?: string | null | undefined;
  /** does the column NOT match the given POSIX regular expression, case sensitive */
  _nregex?: string | null | undefined;
  /** does the column NOT match the given SQL regular expression */
  _nsimilar?: string | null | undefined;
  /** does the column match the given POSIX regular expression, case sensitive */
  _regex?: string | null | undefined;
  /** does the column match the given SQL regular expression */
  _similar?: string | null | undefined;
};

/** Boolean expression to filter rows from the table "boost_counts". All fields are combined with a logical 'AND'. */
export type Boost_Counts_Bool_Exp = {
  _and?: Array<Boost_Counts_Bool_Exp> | null | undefined;
  _not?: Boost_Counts_Bool_Exp | null | undefined;
  _or?: Array<Boost_Counts_Bool_Exp> | null | undefined;
  startup_id?: Uuid_Comparison_Exp | null | undefined;
  total?: Int_Comparison_Exp | null | undefined;
};

/** Boolean expression to filter rows from the table "early_adopters". All fields are combined with a logical 'AND'. */
export type Early_Adopters_Bool_Exp = {
  _and?: Array<Early_Adopters_Bool_Exp> | null | undefined;
  _not?: Early_Adopters_Bool_Exp | null | undefined;
  _or?: Array<Early_Adopters_Bool_Exp> | null | undefined;
  position?: Int_Comparison_Exp | null | undefined;
  startup?: Startups_Bool_Exp | null | undefined;
};

export type Jsonb_Cast_Exp = {
  String?: String_Comparison_Exp | null | undefined;
};

/** Boolean expression to compare columns of type "jsonb". All fields are combined with logical 'AND'. */
export type Jsonb_Comparison_Exp = {
  _cast?: Jsonb_Cast_Exp | null | undefined;
  /** is the column contained in the given json value */
  _contained_in?: unknown;
  /** does the column contain the given json value at the top level */
  _contains?: unknown;
  _eq?: unknown;
  _gt?: unknown;
  _gte?: unknown;
  /** does the string exist as a top-level key in the column */
  _has_key?: string | null | undefined;
  /** do all of these strings exist as top-level keys in the column */
  _has_keys_all?: Array<string> | null | undefined;
  /** do any of these strings exist as top-level keys in the column */
  _has_keys_any?: Array<string> | null | undefined;
  _in?: Array<unknown> | null | undefined;
  _is_null?: boolean | null | undefined;
  _lt?: unknown;
  _lte?: unknown;
  _neq?: unknown;
  _nin?: Array<unknown> | null | undefined;
};

/** append existing jsonb value of filtered columns with new jsonb value */
export type Startups_Append_Input = {
  founders?: unknown;
  media?: unknown;
};

/** Boolean expression to filter rows from the table "startups". All fields are combined with a logical 'AND'. */
export type Startups_Bool_Exp = {
  _and?: Array<Startups_Bool_Exp> | null | undefined;
  _not?: Startups_Bool_Exp | null | undefined;
  _or?: Array<Startups_Bool_Exp> | null | undefined;
  about?: String_Comparison_Exp | null | undefined;
  boost_count?: Boost_Counts_Bool_Exp | null | undefined;
  claimed?: Boolean_Comparison_Exp | null | undefined;
  contact_funding?: String_Comparison_Exp | null | undefined;
  contact_general?: String_Comparison_Exp | null | undefined;
  contact_talent?: String_Comparison_Exp | null | undefined;
  contributing_text?: String_Comparison_Exp | null | undefined;
  created_at?: Timestamptz_Comparison_Exp | null | undefined;
  current_round?: String_Comparison_Exp | null | undefined;
  description?: String_Comparison_Exp | null | undefined;
  early_adopter?: Early_Adopters_Bool_Exp | null | undefined;
  features?: String_Comparison_Exp | null | undefined;
  founded_year?: Int_Comparison_Exp | null | undefined;
  founders?: Jsonb_Comparison_Exp | null | undefined;
  funding_ask?: String_Comparison_Exp | null | undefined;
  funding_use?: String_Comparison_Exp | null | undefined;
  github?: String_Comparison_Exp | null | undefined;
  has_financials?: Boolean_Comparison_Exp | null | undefined;
  has_pitch_deck?: Boolean_Comparison_Exp | null | undefined;
  id?: Uuid_Comparison_Exp | null | undefined;
  industry?: String_Comparison_Exp | null | undefined;
  instagram?: String_Comparison_Exp | null | undefined;
  instagram_verified?: Boolean_Comparison_Exp | null | undefined;
  is_hiring?: Boolean_Comparison_Exp | null | undefined;
  is_raising?: Boolean_Comparison_Exp | null | undefined;
  linkedin?: String_Comparison_Exp | null | undefined;
  location?: String_Comparison_Exp | null | undefined;
  media?: Jsonb_Comparison_Exp | null | undefined;
  milestones?: String_Comparison_Exp | null | undefined;
  name?: String_Comparison_Exp | null | undefined;
  open_roles?: String_Comparison_Exp | null | undefined;
  owner_id?: Uuid_Comparison_Exp | null | undefined;
  product_links?: String_Comparison_Exp | null | undefined;
  product_status?: String_Comparison_Exp | null | undefined;
  profile_setup?: Boolean_Comparison_Exp | null | undefined;
  stage?: String_Comparison_Exp | null | undefined;
  tagline?: String_Comparison_Exp | null | undefined;
  team_size?: Int_Comparison_Exp | null | undefined;
  tech_stack?: String_Comparison_Exp | null | undefined;
  twitter?: String_Comparison_Exp | null | undefined;
  updated_at?: Timestamptz_Comparison_Exp | null | undefined;
  verified?: Boolean_Comparison_Exp | null | undefined;
  verified_domain?: String_Comparison_Exp | null | undefined;
  video_url?: String_Comparison_Exp | null | undefined;
  website?: String_Comparison_Exp | null | undefined;
};

/** input type for updating data in table "startups" */
export type Startups_Set_Input = {
  about?: string | null | undefined;
  contact_funding?: string | null | undefined;
  contact_general?: string | null | undefined;
  contact_talent?: string | null | undefined;
  contributing_text?: string | null | undefined;
  current_round?: string | null | undefined;
  description?: string | null | undefined;
  features?: string | null | undefined;
  founded_year?: number | null | undefined;
  founders?: unknown;
  funding_ask?: string | null | undefined;
  funding_use?: string | null | undefined;
  github?: string | null | undefined;
  has_financials?: boolean | null | undefined;
  has_pitch_deck?: boolean | null | undefined;
  industry?: string | null | undefined;
  instagram?: string | null | undefined;
  is_hiring?: boolean | null | undefined;
  is_raising?: boolean | null | undefined;
  linkedin?: string | null | undefined;
  location?: string | null | undefined;
  media?: unknown;
  milestones?: string | null | undefined;
  name?: string | null | undefined;
  open_roles?: string | null | undefined;
  product_links?: string | null | undefined;
  product_status?: string | null | undefined;
  profile_setup?: boolean | null | undefined;
  stage?: string | null | undefined;
  tagline?: string | null | undefined;
  team_size?: number | null | undefined;
  tech_stack?: string | null | undefined;
  twitter?: string | null | undefined;
  video_url?: string | null | undefined;
  website?: string | null | undefined;
};

/** Boolean expression to compare columns of type "timestamptz". All fields are combined with logical 'AND'. */
export type Timestamptz_Comparison_Exp = {
  _eq?: string | null | undefined;
  _gt?: string | null | undefined;
  _gte?: string | null | undefined;
  _in?: Array<string> | null | undefined;
  _is_null?: boolean | null | undefined;
  _lt?: string | null | undefined;
  _lte?: string | null | undefined;
  _neq?: string | null | undefined;
  _nin?: Array<string> | null | undefined;
};

/** Boolean expression to compare columns of type "uuid". All fields are combined with logical 'AND'. */
export type Uuid_Comparison_Exp = {
  _eq?: string | null | undefined;
  _gt?: string | null | undefined;
  _gte?: string | null | undefined;
  _in?: Array<string> | null | undefined;
  _is_null?: boolean | null | undefined;
  _lt?: string | null | undefined;
  _lte?: string | null | undefined;
  _neq?: string | null | undefined;
  _nin?: Array<string> | null | undefined;
};

export type DirectoryQueryVariables = Exact<{
  filter: Startups_Bool_Exp;
}>;


export type DirectoryQuery = { startups: Array<{ id: string, name: string, owner_id: string | null, profile_setup: boolean, claimed: boolean, verified: boolean, verified_domain: string | null, instagram_verified: boolean, tagline: string | null, description: string | null, about: string | null, video_url: string | null, milestones: string | null, website: string | null, media: unknown, stage: string | null, industry: string | null, team_size: number | null, location: string | null, founded_year: number | null, tech_stack: string | null, product_links: string | null, product_status: string | null, features: string | null, founders: unknown, linkedin: string | null, twitter: string | null, github: string | null, instagram: string | null, is_raising: boolean, current_round: string | null, funding_ask: string | null, funding_use: string | null, has_pitch_deck: boolean, has_financials: boolean, is_hiring: boolean, open_roles: string | null, contributing_text: string | null, contact_general: string | null, contact_funding: string | null, contact_talent: string | null, created_at: string, updated_at: string, early_adopter: { position: number | null } | null, boost_count: { total: number | null } | null }> };

export type EarlyAdopterProgressQueryVariables = Exact<{ [key: string]: never; }>;


export type EarlyAdopterProgressQuery = { early_adopter_progress: Array<{ issued: number | null }> };

export type ProfileFieldsFragment = { id: string, name: string, owner_id: string | null, profile_setup: boolean, claimed: boolean, verified: boolean, verified_domain: string | null, instagram_verified: boolean, tagline: string | null, description: string | null, about: string | null, video_url: string | null, milestones: string | null, website: string | null, media: unknown, stage: string | null, industry: string | null, team_size: number | null, location: string | null, founded_year: number | null, tech_stack: string | null, product_links: string | null, product_status: string | null, features: string | null, founders: unknown, linkedin: string | null, twitter: string | null, github: string | null, instagram: string | null, is_raising: boolean, current_round: string | null, funding_ask: string | null, funding_use: string | null, has_pitch_deck: boolean, has_financials: boolean, is_hiring: boolean, open_roles: string | null, contributing_text: string | null, contact_general: string | null, contact_funding: string | null, contact_talent: string | null, created_at: string, updated_at: string, early_adopter: { position: number | null } | null, boost_count: { total: number | null } | null };

export type MyProfileQueryVariables = Exact<{
  owner: string;
}>;


export type MyProfileQuery = { startups: Array<{ id: string, name: string, owner_id: string | null, profile_setup: boolean, claimed: boolean, verified: boolean, verified_domain: string | null, instagram_verified: boolean, tagline: string | null, description: string | null, about: string | null, video_url: string | null, milestones: string | null, website: string | null, media: unknown, stage: string | null, industry: string | null, team_size: number | null, location: string | null, founded_year: number | null, tech_stack: string | null, product_links: string | null, product_status: string | null, features: string | null, founders: unknown, linkedin: string | null, twitter: string | null, github: string | null, instagram: string | null, is_raising: boolean, current_round: string | null, funding_ask: string | null, funding_use: string | null, has_pitch_deck: boolean, has_financials: boolean, is_hiring: boolean, open_roles: string | null, contributing_text: string | null, contact_general: string | null, contact_funding: string | null, contact_talent: string | null, created_at: string, updated_at: string, early_adopter: { position: number | null } | null, boost_count: { total: number | null } | null }> };

export type CreateProfileMutationVariables = Exact<{
  name: string;
}>;


export type CreateProfileMutation = { insert_startups_one: { id: string, name: string, owner_id: string | null, profile_setup: boolean, claimed: boolean, verified: boolean, verified_domain: string | null, instagram_verified: boolean, tagline: string | null, description: string | null, about: string | null, video_url: string | null, milestones: string | null, website: string | null, media: unknown, stage: string | null, industry: string | null, team_size: number | null, location: string | null, founded_year: number | null, tech_stack: string | null, product_links: string | null, product_status: string | null, features: string | null, founders: unknown, linkedin: string | null, twitter: string | null, github: string | null, instagram: string | null, is_raising: boolean, current_round: string | null, funding_ask: string | null, funding_use: string | null, has_pitch_deck: boolean, has_financials: boolean, is_hiring: boolean, open_roles: string | null, contributing_text: string | null, contact_general: string | null, contact_funding: string | null, contact_talent: string | null, created_at: string, updated_at: string, early_adopter: { position: number | null } | null, boost_count: { total: number | null } | null } | null };

export type EditProfileMutationVariables = Exact<{
  id: string;
  patch: Startups_Set_Input;
  append?: Startups_Append_Input | null | undefined;
}>;


export type EditProfileMutation = { update_startups_by_pk: { id: string, name: string, owner_id: string | null, profile_setup: boolean, claimed: boolean, verified: boolean, verified_domain: string | null, instagram_verified: boolean, tagline: string | null, description: string | null, about: string | null, video_url: string | null, milestones: string | null, website: string | null, media: unknown, stage: string | null, industry: string | null, team_size: number | null, location: string | null, founded_year: number | null, tech_stack: string | null, product_links: string | null, product_status: string | null, features: string | null, founders: unknown, linkedin: string | null, twitter: string | null, github: string | null, instagram: string | null, is_raising: boolean, current_round: string | null, funding_ask: string | null, funding_use: string | null, has_pitch_deck: boolean, has_financials: boolean, is_hiring: boolean, open_roles: string | null, contributing_text: string | null, contact_general: string | null, contact_funding: string | null, contact_talent: string | null, created_at: string, updated_at: string, early_adopter: { position: number | null } | null, boost_count: { total: number | null } | null } | null };

export type EditUnclaimedMutationVariables = Exact<{
  id: string;
  patch: Startups_Set_Input;
  append?: Startups_Append_Input | null | undefined;
}>;


export type EditUnclaimedMutation = { update_startups: { returning: Array<{ id: string, name: string, owner_id: string | null, profile_setup: boolean, claimed: boolean, verified: boolean, verified_domain: string | null, instagram_verified: boolean, tagline: string | null, description: string | null, about: string | null, video_url: string | null, milestones: string | null, website: string | null, media: unknown, stage: string | null, industry: string | null, team_size: number | null, location: string | null, founded_year: number | null, tech_stack: string | null, product_links: string | null, product_status: string | null, features: string | null, founders: unknown, linkedin: string | null, twitter: string | null, github: string | null, instagram: string | null, is_raising: boolean, current_round: string | null, funding_ask: string | null, funding_use: string | null, has_pitch_deck: boolean, has_financials: boolean, is_hiring: boolean, open_roles: string | null, contributing_text: string | null, contact_general: string | null, contact_funding: string | null, contact_talent: string | null, created_at: string, updated_at: string, early_adopter: { position: number | null } | null, boost_count: { total: number | null } | null }> } | null };

export type VerifyStartupDomainMutationVariables = Exact<{
  id: string;
  website: string;
}>;


export type VerifyStartupDomainMutation = { verify_startup_domain: Array<{ id: string, name: string, owner_id: string | null, profile_setup: boolean, claimed: boolean, verified: boolean, verified_domain: string | null, instagram_verified: boolean, tagline: string | null, description: string | null, about: string | null, video_url: string | null, milestones: string | null, website: string | null, media: unknown, stage: string | null, industry: string | null, team_size: number | null, location: string | null, founded_year: number | null, tech_stack: string | null, product_links: string | null, product_status: string | null, features: string | null, founders: unknown, linkedin: string | null, twitter: string | null, github: string | null, instagram: string | null, is_raising: boolean, current_round: string | null, funding_ask: string | null, funding_use: string | null, has_pitch_deck: boolean, has_financials: boolean, is_hiring: boolean, open_roles: string | null, contributing_text: string | null, contact_general: string | null, contact_funding: string | null, contact_talent: string | null, created_at: string, updated_at: string, early_adopter: { position: number | null } | null, boost_count: { total: number | null } | null }> };

export type MyEngagementQueryVariables = Exact<{ [key: string]: never; }>;


export type MyEngagementQuery = { favorites: Array<{ startup_id: string }>, boosts: Array<{ startup_id: string }> };

export type FavoriteMutationVariables = Exact<{
  id: string;
}>;


export type FavoriteMutation = { insert_favorites_one: { startup_id: string } | null };

export type UnfavoriteMutationVariables = Exact<{
  id: string;
}>;


export type UnfavoriteMutation = { delete_favorites: { affected_rows: number } | null };

export type BoostMutationVariables = Exact<{
  id: string;
}>;


export type BoostMutation = { insert_boosts_one: { startup_id: string } | null };

export type MyInstagramRequestQueryVariables = Exact<{
  id: string;
}>;


export type MyInstagramRequestQuery = { pending_instagram_requests: Array<{ instagram: string | null, code: string | null, expires_at: string | null }> };

export type RequestInstagramVerificationMutationVariables = Exact<{
  id: string;
  instagram: string;
}>;


export type RequestInstagramVerificationMutation = { request_instagram_verification: Array<{ instagram: string | null, code: string | null, expires_at: string | null }> };

export const ProfileFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProfileFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"startups"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"owner_id"}},{"kind":"Field","name":{"kind":"Name","value":"profile_setup"}},{"kind":"Field","name":{"kind":"Name","value":"claimed"}},{"kind":"Field","name":{"kind":"Name","value":"verified"}},{"kind":"Field","name":{"kind":"Name","value":"verified_domain"}},{"kind":"Field","name":{"kind":"Name","value":"instagram_verified"}},{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"video_url"}},{"kind":"Field","name":{"kind":"Name","value":"milestones"}},{"kind":"Field","name":{"kind":"Name","value":"website"}},{"kind":"Field","name":{"kind":"Name","value":"media"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"industry"}},{"kind":"Field","name":{"kind":"Name","value":"team_size"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"founded_year"}},{"kind":"Field","name":{"kind":"Name","value":"tech_stack"}},{"kind":"Field","name":{"kind":"Name","value":"product_links"}},{"kind":"Field","name":{"kind":"Name","value":"product_status"}},{"kind":"Field","name":{"kind":"Name","value":"features"}},{"kind":"Field","name":{"kind":"Name","value":"founders"}},{"kind":"Field","name":{"kind":"Name","value":"linkedin"}},{"kind":"Field","name":{"kind":"Name","value":"twitter"}},{"kind":"Field","name":{"kind":"Name","value":"github"}},{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"is_raising"}},{"kind":"Field","name":{"kind":"Name","value":"current_round"}},{"kind":"Field","name":{"kind":"Name","value":"funding_ask"}},{"kind":"Field","name":{"kind":"Name","value":"funding_use"}},{"kind":"Field","name":{"kind":"Name","value":"has_pitch_deck"}},{"kind":"Field","name":{"kind":"Name","value":"has_financials"}},{"kind":"Field","name":{"kind":"Name","value":"is_hiring"}},{"kind":"Field","name":{"kind":"Name","value":"open_roles"}},{"kind":"Field","name":{"kind":"Name","value":"contributing_text"}},{"kind":"Field","name":{"kind":"Name","value":"contact_general"}},{"kind":"Field","name":{"kind":"Name","value":"contact_funding"}},{"kind":"Field","name":{"kind":"Name","value":"contact_talent"}},{"kind":"Field","name":{"kind":"Name","value":"created_at"}},{"kind":"Field","name":{"kind":"Name","value":"updated_at"}},{"kind":"Field","name":{"kind":"Name","value":"early_adopter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"position"}}]}},{"kind":"Field","name":{"kind":"Name","value":"boost_count"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<ProfileFieldsFragment, unknown>;
export const DirectoryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Directory"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"startups_bool_exp"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startups"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"profile_setup"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"BooleanValue","value":true}}]}},{"kind":"ObjectField","name":{"kind":"Name","value":"_and"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"filter"}}]}}]}},{"kind":"Argument","name":{"kind":"Name","value":"order_by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"created_at"},"value":{"kind":"EnumValue","value":"desc"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProfileFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProfileFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"startups"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"owner_id"}},{"kind":"Field","name":{"kind":"Name","value":"profile_setup"}},{"kind":"Field","name":{"kind":"Name","value":"claimed"}},{"kind":"Field","name":{"kind":"Name","value":"verified"}},{"kind":"Field","name":{"kind":"Name","value":"verified_domain"}},{"kind":"Field","name":{"kind":"Name","value":"instagram_verified"}},{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"video_url"}},{"kind":"Field","name":{"kind":"Name","value":"milestones"}},{"kind":"Field","name":{"kind":"Name","value":"website"}},{"kind":"Field","name":{"kind":"Name","value":"media"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"industry"}},{"kind":"Field","name":{"kind":"Name","value":"team_size"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"founded_year"}},{"kind":"Field","name":{"kind":"Name","value":"tech_stack"}},{"kind":"Field","name":{"kind":"Name","value":"product_links"}},{"kind":"Field","name":{"kind":"Name","value":"product_status"}},{"kind":"Field","name":{"kind":"Name","value":"features"}},{"kind":"Field","name":{"kind":"Name","value":"founders"}},{"kind":"Field","name":{"kind":"Name","value":"linkedin"}},{"kind":"Field","name":{"kind":"Name","value":"twitter"}},{"kind":"Field","name":{"kind":"Name","value":"github"}},{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"is_raising"}},{"kind":"Field","name":{"kind":"Name","value":"current_round"}},{"kind":"Field","name":{"kind":"Name","value":"funding_ask"}},{"kind":"Field","name":{"kind":"Name","value":"funding_use"}},{"kind":"Field","name":{"kind":"Name","value":"has_pitch_deck"}},{"kind":"Field","name":{"kind":"Name","value":"has_financials"}},{"kind":"Field","name":{"kind":"Name","value":"is_hiring"}},{"kind":"Field","name":{"kind":"Name","value":"open_roles"}},{"kind":"Field","name":{"kind":"Name","value":"contributing_text"}},{"kind":"Field","name":{"kind":"Name","value":"contact_general"}},{"kind":"Field","name":{"kind":"Name","value":"contact_funding"}},{"kind":"Field","name":{"kind":"Name","value":"contact_talent"}},{"kind":"Field","name":{"kind":"Name","value":"created_at"}},{"kind":"Field","name":{"kind":"Name","value":"updated_at"}},{"kind":"Field","name":{"kind":"Name","value":"early_adopter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"position"}}]}},{"kind":"Field","name":{"kind":"Name","value":"boost_count"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<DirectoryQuery, DirectoryQueryVariables>;
export const EarlyAdopterProgressDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"EarlyAdopterProgress"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"early_adopter_progress"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"issued"}}]}}]}}]} as unknown as DocumentNode<EarlyAdopterProgressQuery, EarlyAdopterProgressQueryVariables>;
export const MyProfileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyProfile"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"owner"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startups"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"owner_id"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"Variable","name":{"kind":"Name","value":"owner"}}}]}},{"kind":"ObjectField","name":{"kind":"Name","value":"claimed"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"BooleanValue","value":true}}]}}]}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"IntValue","value":"1"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProfileFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProfileFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"startups"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"owner_id"}},{"kind":"Field","name":{"kind":"Name","value":"profile_setup"}},{"kind":"Field","name":{"kind":"Name","value":"claimed"}},{"kind":"Field","name":{"kind":"Name","value":"verified"}},{"kind":"Field","name":{"kind":"Name","value":"verified_domain"}},{"kind":"Field","name":{"kind":"Name","value":"instagram_verified"}},{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"video_url"}},{"kind":"Field","name":{"kind":"Name","value":"milestones"}},{"kind":"Field","name":{"kind":"Name","value":"website"}},{"kind":"Field","name":{"kind":"Name","value":"media"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"industry"}},{"kind":"Field","name":{"kind":"Name","value":"team_size"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"founded_year"}},{"kind":"Field","name":{"kind":"Name","value":"tech_stack"}},{"kind":"Field","name":{"kind":"Name","value":"product_links"}},{"kind":"Field","name":{"kind":"Name","value":"product_status"}},{"kind":"Field","name":{"kind":"Name","value":"features"}},{"kind":"Field","name":{"kind":"Name","value":"founders"}},{"kind":"Field","name":{"kind":"Name","value":"linkedin"}},{"kind":"Field","name":{"kind":"Name","value":"twitter"}},{"kind":"Field","name":{"kind":"Name","value":"github"}},{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"is_raising"}},{"kind":"Field","name":{"kind":"Name","value":"current_round"}},{"kind":"Field","name":{"kind":"Name","value":"funding_ask"}},{"kind":"Field","name":{"kind":"Name","value":"funding_use"}},{"kind":"Field","name":{"kind":"Name","value":"has_pitch_deck"}},{"kind":"Field","name":{"kind":"Name","value":"has_financials"}},{"kind":"Field","name":{"kind":"Name","value":"is_hiring"}},{"kind":"Field","name":{"kind":"Name","value":"open_roles"}},{"kind":"Field","name":{"kind":"Name","value":"contributing_text"}},{"kind":"Field","name":{"kind":"Name","value":"contact_general"}},{"kind":"Field","name":{"kind":"Name","value":"contact_funding"}},{"kind":"Field","name":{"kind":"Name","value":"contact_talent"}},{"kind":"Field","name":{"kind":"Name","value":"created_at"}},{"kind":"Field","name":{"kind":"Name","value":"updated_at"}},{"kind":"Field","name":{"kind":"Name","value":"early_adopter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"position"}}]}},{"kind":"Field","name":{"kind":"Name","value":"boost_count"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<MyProfileQuery, MyProfileQueryVariables>;
export const CreateProfileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateProfile"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"insert_startups_one"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"object"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProfileFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProfileFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"startups"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"owner_id"}},{"kind":"Field","name":{"kind":"Name","value":"profile_setup"}},{"kind":"Field","name":{"kind":"Name","value":"claimed"}},{"kind":"Field","name":{"kind":"Name","value":"verified"}},{"kind":"Field","name":{"kind":"Name","value":"verified_domain"}},{"kind":"Field","name":{"kind":"Name","value":"instagram_verified"}},{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"video_url"}},{"kind":"Field","name":{"kind":"Name","value":"milestones"}},{"kind":"Field","name":{"kind":"Name","value":"website"}},{"kind":"Field","name":{"kind":"Name","value":"media"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"industry"}},{"kind":"Field","name":{"kind":"Name","value":"team_size"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"founded_year"}},{"kind":"Field","name":{"kind":"Name","value":"tech_stack"}},{"kind":"Field","name":{"kind":"Name","value":"product_links"}},{"kind":"Field","name":{"kind":"Name","value":"product_status"}},{"kind":"Field","name":{"kind":"Name","value":"features"}},{"kind":"Field","name":{"kind":"Name","value":"founders"}},{"kind":"Field","name":{"kind":"Name","value":"linkedin"}},{"kind":"Field","name":{"kind":"Name","value":"twitter"}},{"kind":"Field","name":{"kind":"Name","value":"github"}},{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"is_raising"}},{"kind":"Field","name":{"kind":"Name","value":"current_round"}},{"kind":"Field","name":{"kind":"Name","value":"funding_ask"}},{"kind":"Field","name":{"kind":"Name","value":"funding_use"}},{"kind":"Field","name":{"kind":"Name","value":"has_pitch_deck"}},{"kind":"Field","name":{"kind":"Name","value":"has_financials"}},{"kind":"Field","name":{"kind":"Name","value":"is_hiring"}},{"kind":"Field","name":{"kind":"Name","value":"open_roles"}},{"kind":"Field","name":{"kind":"Name","value":"contributing_text"}},{"kind":"Field","name":{"kind":"Name","value":"contact_general"}},{"kind":"Field","name":{"kind":"Name","value":"contact_funding"}},{"kind":"Field","name":{"kind":"Name","value":"contact_talent"}},{"kind":"Field","name":{"kind":"Name","value":"created_at"}},{"kind":"Field","name":{"kind":"Name","value":"updated_at"}},{"kind":"Field","name":{"kind":"Name","value":"early_adopter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"position"}}]}},{"kind":"Field","name":{"kind":"Name","value":"boost_count"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<CreateProfileMutation, CreateProfileMutationVariables>;
export const EditProfileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"EditProfile"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"patch"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"startups_set_input"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"append"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"startups_append_input"}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"update_startups_by_pk"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"pk_columns"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}},{"kind":"Argument","name":{"kind":"Name","value":"_set"},"value":{"kind":"Variable","name":{"kind":"Name","value":"patch"}}},{"kind":"Argument","name":{"kind":"Name","value":"_append"},"value":{"kind":"Variable","name":{"kind":"Name","value":"append"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProfileFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProfileFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"startups"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"owner_id"}},{"kind":"Field","name":{"kind":"Name","value":"profile_setup"}},{"kind":"Field","name":{"kind":"Name","value":"claimed"}},{"kind":"Field","name":{"kind":"Name","value":"verified"}},{"kind":"Field","name":{"kind":"Name","value":"verified_domain"}},{"kind":"Field","name":{"kind":"Name","value":"instagram_verified"}},{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"video_url"}},{"kind":"Field","name":{"kind":"Name","value":"milestones"}},{"kind":"Field","name":{"kind":"Name","value":"website"}},{"kind":"Field","name":{"kind":"Name","value":"media"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"industry"}},{"kind":"Field","name":{"kind":"Name","value":"team_size"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"founded_year"}},{"kind":"Field","name":{"kind":"Name","value":"tech_stack"}},{"kind":"Field","name":{"kind":"Name","value":"product_links"}},{"kind":"Field","name":{"kind":"Name","value":"product_status"}},{"kind":"Field","name":{"kind":"Name","value":"features"}},{"kind":"Field","name":{"kind":"Name","value":"founders"}},{"kind":"Field","name":{"kind":"Name","value":"linkedin"}},{"kind":"Field","name":{"kind":"Name","value":"twitter"}},{"kind":"Field","name":{"kind":"Name","value":"github"}},{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"is_raising"}},{"kind":"Field","name":{"kind":"Name","value":"current_round"}},{"kind":"Field","name":{"kind":"Name","value":"funding_ask"}},{"kind":"Field","name":{"kind":"Name","value":"funding_use"}},{"kind":"Field","name":{"kind":"Name","value":"has_pitch_deck"}},{"kind":"Field","name":{"kind":"Name","value":"has_financials"}},{"kind":"Field","name":{"kind":"Name","value":"is_hiring"}},{"kind":"Field","name":{"kind":"Name","value":"open_roles"}},{"kind":"Field","name":{"kind":"Name","value":"contributing_text"}},{"kind":"Field","name":{"kind":"Name","value":"contact_general"}},{"kind":"Field","name":{"kind":"Name","value":"contact_funding"}},{"kind":"Field","name":{"kind":"Name","value":"contact_talent"}},{"kind":"Field","name":{"kind":"Name","value":"created_at"}},{"kind":"Field","name":{"kind":"Name","value":"updated_at"}},{"kind":"Field","name":{"kind":"Name","value":"early_adopter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"position"}}]}},{"kind":"Field","name":{"kind":"Name","value":"boost_count"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<EditProfileMutation, EditProfileMutationVariables>;
export const EditUnclaimedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"EditUnclaimed"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"patch"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"startups_set_input"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"append"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"startups_append_input"}},"defaultValue":{"kind":"ObjectValue","fields":[]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"update_startups"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"id"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}},{"kind":"ObjectField","name":{"kind":"Name","value":"claimed"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"BooleanValue","value":false}}]}},{"kind":"ObjectField","name":{"kind":"Name","value":"profile_setup"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"BooleanValue","value":true}}]}}]}},{"kind":"Argument","name":{"kind":"Name","value":"_set"},"value":{"kind":"Variable","name":{"kind":"Name","value":"patch"}}},{"kind":"Argument","name":{"kind":"Name","value":"_append"},"value":{"kind":"Variable","name":{"kind":"Name","value":"append"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"returning"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProfileFields"}}]}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProfileFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"startups"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"owner_id"}},{"kind":"Field","name":{"kind":"Name","value":"profile_setup"}},{"kind":"Field","name":{"kind":"Name","value":"claimed"}},{"kind":"Field","name":{"kind":"Name","value":"verified"}},{"kind":"Field","name":{"kind":"Name","value":"verified_domain"}},{"kind":"Field","name":{"kind":"Name","value":"instagram_verified"}},{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"video_url"}},{"kind":"Field","name":{"kind":"Name","value":"milestones"}},{"kind":"Field","name":{"kind":"Name","value":"website"}},{"kind":"Field","name":{"kind":"Name","value":"media"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"industry"}},{"kind":"Field","name":{"kind":"Name","value":"team_size"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"founded_year"}},{"kind":"Field","name":{"kind":"Name","value":"tech_stack"}},{"kind":"Field","name":{"kind":"Name","value":"product_links"}},{"kind":"Field","name":{"kind":"Name","value":"product_status"}},{"kind":"Field","name":{"kind":"Name","value":"features"}},{"kind":"Field","name":{"kind":"Name","value":"founders"}},{"kind":"Field","name":{"kind":"Name","value":"linkedin"}},{"kind":"Field","name":{"kind":"Name","value":"twitter"}},{"kind":"Field","name":{"kind":"Name","value":"github"}},{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"is_raising"}},{"kind":"Field","name":{"kind":"Name","value":"current_round"}},{"kind":"Field","name":{"kind":"Name","value":"funding_ask"}},{"kind":"Field","name":{"kind":"Name","value":"funding_use"}},{"kind":"Field","name":{"kind":"Name","value":"has_pitch_deck"}},{"kind":"Field","name":{"kind":"Name","value":"has_financials"}},{"kind":"Field","name":{"kind":"Name","value":"is_hiring"}},{"kind":"Field","name":{"kind":"Name","value":"open_roles"}},{"kind":"Field","name":{"kind":"Name","value":"contributing_text"}},{"kind":"Field","name":{"kind":"Name","value":"contact_general"}},{"kind":"Field","name":{"kind":"Name","value":"contact_funding"}},{"kind":"Field","name":{"kind":"Name","value":"contact_talent"}},{"kind":"Field","name":{"kind":"Name","value":"created_at"}},{"kind":"Field","name":{"kind":"Name","value":"updated_at"}},{"kind":"Field","name":{"kind":"Name","value":"early_adopter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"position"}}]}},{"kind":"Field","name":{"kind":"Name","value":"boost_count"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<EditUnclaimedMutation, EditUnclaimedMutationVariables>;
export const VerifyStartupDomainDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"VerifyStartupDomain"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"website"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verify_startup_domain"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"args"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"expected_website"},"value":{"kind":"Variable","name":{"kind":"Name","value":"website"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ProfileFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ProfileFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"startups"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"owner_id"}},{"kind":"Field","name":{"kind":"Name","value":"profile_setup"}},{"kind":"Field","name":{"kind":"Name","value":"claimed"}},{"kind":"Field","name":{"kind":"Name","value":"verified"}},{"kind":"Field","name":{"kind":"Name","value":"verified_domain"}},{"kind":"Field","name":{"kind":"Name","value":"instagram_verified"}},{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"video_url"}},{"kind":"Field","name":{"kind":"Name","value":"milestones"}},{"kind":"Field","name":{"kind":"Name","value":"website"}},{"kind":"Field","name":{"kind":"Name","value":"media"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"industry"}},{"kind":"Field","name":{"kind":"Name","value":"team_size"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"founded_year"}},{"kind":"Field","name":{"kind":"Name","value":"tech_stack"}},{"kind":"Field","name":{"kind":"Name","value":"product_links"}},{"kind":"Field","name":{"kind":"Name","value":"product_status"}},{"kind":"Field","name":{"kind":"Name","value":"features"}},{"kind":"Field","name":{"kind":"Name","value":"founders"}},{"kind":"Field","name":{"kind":"Name","value":"linkedin"}},{"kind":"Field","name":{"kind":"Name","value":"twitter"}},{"kind":"Field","name":{"kind":"Name","value":"github"}},{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"is_raising"}},{"kind":"Field","name":{"kind":"Name","value":"current_round"}},{"kind":"Field","name":{"kind":"Name","value":"funding_ask"}},{"kind":"Field","name":{"kind":"Name","value":"funding_use"}},{"kind":"Field","name":{"kind":"Name","value":"has_pitch_deck"}},{"kind":"Field","name":{"kind":"Name","value":"has_financials"}},{"kind":"Field","name":{"kind":"Name","value":"is_hiring"}},{"kind":"Field","name":{"kind":"Name","value":"open_roles"}},{"kind":"Field","name":{"kind":"Name","value":"contributing_text"}},{"kind":"Field","name":{"kind":"Name","value":"contact_general"}},{"kind":"Field","name":{"kind":"Name","value":"contact_funding"}},{"kind":"Field","name":{"kind":"Name","value":"contact_talent"}},{"kind":"Field","name":{"kind":"Name","value":"created_at"}},{"kind":"Field","name":{"kind":"Name","value":"updated_at"}},{"kind":"Field","name":{"kind":"Name","value":"early_adopter"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"position"}}]}},{"kind":"Field","name":{"kind":"Name","value":"boost_count"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<VerifyStartupDomainMutation, VerifyStartupDomainMutationVariables>;
export const MyEngagementDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyEngagement"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"favorites"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startup_id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"boosts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startup_id"}}]}}]}}]} as unknown as DocumentNode<MyEngagementQuery, MyEngagementQueryVariables>;
export const FavoriteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Favorite"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"insert_favorites_one"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"object"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startup_id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startup_id"}}]}}]}}]} as unknown as DocumentNode<FavoriteMutation, FavoriteMutationVariables>;
export const UnfavoriteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Unfavorite"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete_favorites"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startup_id"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"affected_rows"}}]}}]}}]} as unknown as DocumentNode<UnfavoriteMutation, UnfavoriteMutationVariables>;
export const BoostDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Boost"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"insert_boosts_one"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"object"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startup_id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startup_id"}}]}}]}}]} as unknown as DocumentNode<BoostMutation, BoostMutationVariables>;
export const MyInstagramRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyInstagramRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pending_instagram_requests"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startup_id"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"expires_at"}}]}}]}}]} as unknown as DocumentNode<MyInstagramRequestQuery, MyInstagramRequestQueryVariables>;
export const RequestInstagramVerificationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RequestInstagramVerification"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"instagram"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"request_instagram_verification"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"args"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startup"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"ObjectField","name":{"kind":"Name","value":"expected_instagram"},"value":{"kind":"Variable","name":{"kind":"Name","value":"instagram"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"code"}},{"kind":"Field","name":{"kind":"Name","value":"expires_at"}}]}}]}}]} as unknown as DocumentNode<RequestInstagramVerificationMutation, RequestInstagramVerificationMutationVariables>;