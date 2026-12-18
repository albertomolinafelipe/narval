import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  jsonb: { input: unknown; output: unknown; }
  timestamptz: { input: string; output: string; }
  uuid: { input: string; output: string; }
};

/** Boolean expression to compare columns of type "Boolean". All fields are combined with logical 'AND'. */
export type Boolean_Comparison_Exp = {
  _eq?: InputMaybe<Scalars['Boolean']['input']>;
  _gt?: InputMaybe<Scalars['Boolean']['input']>;
  _gte?: InputMaybe<Scalars['Boolean']['input']>;
  _in?: InputMaybe<Array<Scalars['Boolean']['input']>>;
  _is_null?: InputMaybe<Scalars['Boolean']['input']>;
  _lt?: InputMaybe<Scalars['Boolean']['input']>;
  _lte?: InputMaybe<Scalars['Boolean']['input']>;
  _neq?: InputMaybe<Scalars['Boolean']['input']>;
  _nin?: InputMaybe<Array<Scalars['Boolean']['input']>>;
};

/** Boolean expression to compare columns of type "Int". All fields are combined with logical 'AND'. */
export type Int_Comparison_Exp = {
  _eq?: InputMaybe<Scalars['Int']['input']>;
  _gt?: InputMaybe<Scalars['Int']['input']>;
  _gte?: InputMaybe<Scalars['Int']['input']>;
  _in?: InputMaybe<Array<Scalars['Int']['input']>>;
  _is_null?: InputMaybe<Scalars['Boolean']['input']>;
  _lt?: InputMaybe<Scalars['Int']['input']>;
  _lte?: InputMaybe<Scalars['Int']['input']>;
  _neq?: InputMaybe<Scalars['Int']['input']>;
  _nin?: InputMaybe<Array<Scalars['Int']['input']>>;
};

/** Boolean expression to compare columns of type "String". All fields are combined with logical 'AND'. */
export type String_Comparison_Exp = {
  _eq?: InputMaybe<Scalars['String']['input']>;
  _gt?: InputMaybe<Scalars['String']['input']>;
  _gte?: InputMaybe<Scalars['String']['input']>;
  /** does the column match the given case-insensitive pattern */
  _ilike?: InputMaybe<Scalars['String']['input']>;
  _in?: InputMaybe<Array<Scalars['String']['input']>>;
  /** does the column match the given POSIX regular expression, case insensitive */
  _iregex?: InputMaybe<Scalars['String']['input']>;
  _is_null?: InputMaybe<Scalars['Boolean']['input']>;
  /** does the column match the given pattern */
  _like?: InputMaybe<Scalars['String']['input']>;
  _lt?: InputMaybe<Scalars['String']['input']>;
  _lte?: InputMaybe<Scalars['String']['input']>;
  _neq?: InputMaybe<Scalars['String']['input']>;
  /** does the column NOT match the given case-insensitive pattern */
  _nilike?: InputMaybe<Scalars['String']['input']>;
  _nin?: InputMaybe<Array<Scalars['String']['input']>>;
  /** does the column NOT match the given POSIX regular expression, case insensitive */
  _niregex?: InputMaybe<Scalars['String']['input']>;
  /** does the column NOT match the given pattern */
  _nlike?: InputMaybe<Scalars['String']['input']>;
  /** does the column NOT match the given POSIX regular expression, case sensitive */
  _nregex?: InputMaybe<Scalars['String']['input']>;
  /** does the column NOT match the given SQL regular expression */
  _nsimilar?: InputMaybe<Scalars['String']['input']>;
  /** does the column match the given POSIX regular expression, case sensitive */
  _regex?: InputMaybe<Scalars['String']['input']>;
  /** does the column match the given SQL regular expression */
  _similar?: InputMaybe<Scalars['String']['input']>;
};

/** columns and relationships of "boost_counts" */
export type Boost_Counts = {
  __typename?: 'boost_counts';
  startup_id?: Maybe<Scalars['uuid']['output']>;
  total?: Maybe<Scalars['Int']['output']>;
};

/** Boolean expression to filter rows from the table "boost_counts". All fields are combined with a logical 'AND'. */
export type Boost_Counts_Bool_Exp = {
  _and?: InputMaybe<Array<Boost_Counts_Bool_Exp>>;
  _not?: InputMaybe<Boost_Counts_Bool_Exp>;
  _or?: InputMaybe<Array<Boost_Counts_Bool_Exp>>;
  startup_id?: InputMaybe<Uuid_Comparison_Exp>;
  total?: InputMaybe<Int_Comparison_Exp>;
};

/** Ordering options when selecting data from "boost_counts". */
export type Boost_Counts_Order_By = {
  startup_id?: InputMaybe<Order_By>;
  total?: InputMaybe<Order_By>;
};

/** select columns of table "boost_counts" */
export enum Boost_Counts_Select_Column {
  /** column name */
  StartupId = 'startup_id',
  /** column name */
  Total = 'total'
}

/** Streaming cursor of the table "boost_counts" */
export type Boost_Counts_Stream_Cursor_Input = {
  /** Stream column input with initial value */
  initial_value: Boost_Counts_Stream_Cursor_Value_Input;
  /** cursor ordering */
  ordering?: InputMaybe<Cursor_Ordering>;
};

/** Initial value of the column from where the streaming should start */
export type Boost_Counts_Stream_Cursor_Value_Input = {
  startup_id?: InputMaybe<Scalars['uuid']['input']>;
  total?: InputMaybe<Scalars['Int']['input']>;
};

/** columns and relationships of "boosts" */
export type Boosts = {
  __typename?: 'boosts';
  /** An object relationship */
  startup: Startups;
  startup_id: Scalars['uuid']['output'];
};

/** Boolean expression to filter rows from the table "boosts". All fields are combined with a logical 'AND'. */
export type Boosts_Bool_Exp = {
  _and?: InputMaybe<Array<Boosts_Bool_Exp>>;
  _not?: InputMaybe<Boosts_Bool_Exp>;
  _or?: InputMaybe<Array<Boosts_Bool_Exp>>;
  startup?: InputMaybe<Startups_Bool_Exp>;
  startup_id?: InputMaybe<Uuid_Comparison_Exp>;
};

/** unique or primary key constraints on table "boosts" */
export enum Boosts_Constraint {
  /** unique or primary key constraint on columns "user_id", "startup_id" */
  BoostsPkey = 'boosts_pkey'
}

/** input type for inserting data into table "boosts" */
export type Boosts_Insert_Input = {
  startup_id?: InputMaybe<Scalars['uuid']['input']>;
};

/** response of any mutation on the table "boosts" */
export type Boosts_Mutation_Response = {
  __typename?: 'boosts_mutation_response';
  /** number of rows affected by the mutation */
  affected_rows: Scalars['Int']['output'];
  /** data from the rows affected by the mutation */
  returning: Array<Boosts>;
};

/** on_conflict condition type for table "boosts" */
export type Boosts_On_Conflict = {
  constraint: Boosts_Constraint;
  update_columns?: Array<Boosts_Update_Column>;
  where?: InputMaybe<Boosts_Bool_Exp>;
};

/** Ordering options when selecting data from "boosts". */
export type Boosts_Order_By = {
  startup?: InputMaybe<Startups_Order_By>;
  startup_id?: InputMaybe<Order_By>;
};

/** select columns of table "boosts" */
export enum Boosts_Select_Column {
  /** column name */
  StartupId = 'startup_id'
}

/** Streaming cursor of the table "boosts" */
export type Boosts_Stream_Cursor_Input = {
  /** Stream column input with initial value */
  initial_value: Boosts_Stream_Cursor_Value_Input;
  /** cursor ordering */
  ordering?: InputMaybe<Cursor_Ordering>;
};

/** Initial value of the column from where the streaming should start */
export type Boosts_Stream_Cursor_Value_Input = {
  startup_id?: InputMaybe<Scalars['uuid']['input']>;
};

/** placeholder for update columns of table "boosts" (current role has no relevant permissions) */
export enum Boosts_Update_Column {
  /** placeholder (do not use) */
  Placeholder = '_PLACEHOLDER'
}

/** ordering argument of a cursor */
export enum Cursor_Ordering {
  /** ascending ordering of the cursor */
  Asc = 'ASC',
  /** descending ordering of the cursor */
  Desc = 'DESC'
}

/** columns and relationships of "favorites" */
export type Favorites = {
  __typename?: 'favorites';
  /** An object relationship */
  startup: Startups;
  startup_id: Scalars['uuid']['output'];
};

/** Boolean expression to filter rows from the table "favorites". All fields are combined with a logical 'AND'. */
export type Favorites_Bool_Exp = {
  _and?: InputMaybe<Array<Favorites_Bool_Exp>>;
  _not?: InputMaybe<Favorites_Bool_Exp>;
  _or?: InputMaybe<Array<Favorites_Bool_Exp>>;
  startup?: InputMaybe<Startups_Bool_Exp>;
  startup_id?: InputMaybe<Uuid_Comparison_Exp>;
};

/** unique or primary key constraints on table "favorites" */
export enum Favorites_Constraint {
  /** unique or primary key constraint on columns "user_id", "startup_id" */
  FavoritesPkey = 'favorites_pkey'
}

/** input type for inserting data into table "favorites" */
export type Favorites_Insert_Input = {
  startup_id?: InputMaybe<Scalars['uuid']['input']>;
};

/** response of any mutation on the table "favorites" */
export type Favorites_Mutation_Response = {
  __typename?: 'favorites_mutation_response';
  /** number of rows affected by the mutation */
  affected_rows: Scalars['Int']['output'];
  /** data from the rows affected by the mutation */
  returning: Array<Favorites>;
};

/** on_conflict condition type for table "favorites" */
export type Favorites_On_Conflict = {
  constraint: Favorites_Constraint;
  update_columns?: Array<Favorites_Update_Column>;
  where?: InputMaybe<Favorites_Bool_Exp>;
};

/** Ordering options when selecting data from "favorites". */
export type Favorites_Order_By = {
  startup?: InputMaybe<Startups_Order_By>;
  startup_id?: InputMaybe<Order_By>;
};

/** select columns of table "favorites" */
export enum Favorites_Select_Column {
  /** column name */
  StartupId = 'startup_id'
}

/** Streaming cursor of the table "favorites" */
export type Favorites_Stream_Cursor_Input = {
  /** Stream column input with initial value */
  initial_value: Favorites_Stream_Cursor_Value_Input;
  /** cursor ordering */
  ordering?: InputMaybe<Cursor_Ordering>;
};

/** Initial value of the column from where the streaming should start */
export type Favorites_Stream_Cursor_Value_Input = {
  startup_id?: InputMaybe<Scalars['uuid']['input']>;
};

/** placeholder for update columns of table "favorites" (current role has no relevant permissions) */
export enum Favorites_Update_Column {
  /** placeholder (do not use) */
  Placeholder = '_PLACEHOLDER'
}

export type Jsonb_Cast_Exp = {
  String?: InputMaybe<String_Comparison_Exp>;
};

/** Boolean expression to compare columns of type "jsonb". All fields are combined with logical 'AND'. */
export type Jsonb_Comparison_Exp = {
  _cast?: InputMaybe<Jsonb_Cast_Exp>;
  /** is the column contained in the given json value */
  _contained_in?: InputMaybe<Scalars['jsonb']['input']>;
  /** does the column contain the given json value at the top level */
  _contains?: InputMaybe<Scalars['jsonb']['input']>;
  _eq?: InputMaybe<Scalars['jsonb']['input']>;
  _gt?: InputMaybe<Scalars['jsonb']['input']>;
  _gte?: InputMaybe<Scalars['jsonb']['input']>;
  /** does the string exist as a top-level key in the column */
  _has_key?: InputMaybe<Scalars['String']['input']>;
  /** do all of these strings exist as top-level keys in the column */
  _has_keys_all?: InputMaybe<Array<Scalars['String']['input']>>;
  /** do any of these strings exist as top-level keys in the column */
  _has_keys_any?: InputMaybe<Array<Scalars['String']['input']>>;
  _in?: InputMaybe<Array<Scalars['jsonb']['input']>>;
  _is_null?: InputMaybe<Scalars['Boolean']['input']>;
  _lt?: InputMaybe<Scalars['jsonb']['input']>;
  _lte?: InputMaybe<Scalars['jsonb']['input']>;
  _neq?: InputMaybe<Scalars['jsonb']['input']>;
  _nin?: InputMaybe<Array<Scalars['jsonb']['input']>>;
};

/** mutation root */
export type Mutation_Root = {
  __typename?: 'mutation_root';
  /** delete data from the table: "favorites" */
  delete_favorites?: Maybe<Favorites_Mutation_Response>;
  /** insert data into the table: "boosts" */
  insert_boosts?: Maybe<Boosts_Mutation_Response>;
  /** insert a single row into the table: "boosts" */
  insert_boosts_one?: Maybe<Boosts>;
  /** insert data into the table: "favorites" */
  insert_favorites?: Maybe<Favorites_Mutation_Response>;
  /** insert a single row into the table: "favorites" */
  insert_favorites_one?: Maybe<Favorites>;
};


/** mutation root */
export type Mutation_RootDelete_FavoritesArgs = {
  where: Favorites_Bool_Exp;
};


/** mutation root */
export type Mutation_RootInsert_BoostsArgs = {
  objects: Array<Boosts_Insert_Input>;
  on_conflict?: InputMaybe<Boosts_On_Conflict>;
};


/** mutation root */
export type Mutation_RootInsert_Boosts_OneArgs = {
  object: Boosts_Insert_Input;
  on_conflict?: InputMaybe<Boosts_On_Conflict>;
};


/** mutation root */
export type Mutation_RootInsert_FavoritesArgs = {
  objects: Array<Favorites_Insert_Input>;
  on_conflict?: InputMaybe<Favorites_On_Conflict>;
};


/** mutation root */
export type Mutation_RootInsert_Favorites_OneArgs = {
  object: Favorites_Insert_Input;
  on_conflict?: InputMaybe<Favorites_On_Conflict>;
};

/** column ordering options */
export enum Order_By {
  /** in ascending order, nulls last */
  Asc = 'asc',
  /** in ascending order, nulls first */
  AscNullsFirst = 'asc_nulls_first',
  /** in ascending order, nulls last */
  AscNullsLast = 'asc_nulls_last',
  /** in descending order, nulls first */
  Desc = 'desc',
  /** in descending order, nulls first */
  DescNullsFirst = 'desc_nulls_first',
  /** in descending order, nulls last */
  DescNullsLast = 'desc_nulls_last'
}

export type Query_Root = {
  __typename?: 'query_root';
  /** fetch data from the table: "boost_counts" */
  boost_counts: Array<Boost_Counts>;
  /** fetch data from the table: "boosts" */
  boosts: Array<Boosts>;
  /** fetch data from the table: "favorites" */
  favorites: Array<Favorites>;
  /** fetch data from the table: "startups" */
  startups: Array<Startups>;
  /** fetch data from the table: "startups" using primary key columns */
  startups_by_pk?: Maybe<Startups>;
};


export type Query_RootBoost_CountsArgs = {
  distinct_on?: InputMaybe<Array<Boost_Counts_Select_Column>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  order_by?: InputMaybe<Array<Boost_Counts_Order_By>>;
  where?: InputMaybe<Boost_Counts_Bool_Exp>;
};


export type Query_RootBoostsArgs = {
  distinct_on?: InputMaybe<Array<Boosts_Select_Column>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  order_by?: InputMaybe<Array<Boosts_Order_By>>;
  where?: InputMaybe<Boosts_Bool_Exp>;
};


export type Query_RootFavoritesArgs = {
  distinct_on?: InputMaybe<Array<Favorites_Select_Column>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  order_by?: InputMaybe<Array<Favorites_Order_By>>;
  where?: InputMaybe<Favorites_Bool_Exp>;
};


export type Query_RootStartupsArgs = {
  distinct_on?: InputMaybe<Array<Startups_Select_Column>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  order_by?: InputMaybe<Array<Startups_Order_By>>;
  where?: InputMaybe<Startups_Bool_Exp>;
};


export type Query_RootStartups_By_PkArgs = {
  id: Scalars['uuid']['input'];
};

/** columns and relationships of "startups" */
export type Startups = {
  __typename?: 'startups';
  about?: Maybe<Scalars['String']['output']>;
  banner_image?: Maybe<Scalars['String']['output']>;
  /** An object relationship */
  boost_count?: Maybe<Boost_Counts>;
  claimed: Scalars['Boolean']['output'];
  contact_funding?: Maybe<Scalars['String']['output']>;
  contact_general?: Maybe<Scalars['String']['output']>;
  contact_talent?: Maybe<Scalars['String']['output']>;
  contributing_text?: Maybe<Scalars['String']['output']>;
  created_at: Scalars['timestamptz']['output'];
  current_round?: Maybe<Scalars['String']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  features?: Maybe<Scalars['String']['output']>;
  founded_year?: Maybe<Scalars['Int']['output']>;
  founders: Scalars['jsonb']['output'];
  funding_ask?: Maybe<Scalars['String']['output']>;
  funding_use?: Maybe<Scalars['String']['output']>;
  gallery?: Maybe<Scalars['String']['output']>;
  github?: Maybe<Scalars['String']['output']>;
  id: Scalars['uuid']['output'];
  industry?: Maybe<Scalars['String']['output']>;
  instagram?: Maybe<Scalars['String']['output']>;
  instagram_verified: Scalars['Boolean']['output'];
  is_hiring: Scalars['Boolean']['output'];
  is_raising: Scalars['Boolean']['output'];
  linkedin?: Maybe<Scalars['String']['output']>;
  location?: Maybe<Scalars['String']['output']>;
  logo_url?: Maybe<Scalars['String']['output']>;
  milestones?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  open_roles?: Maybe<Scalars['String']['output']>;
  owner_id?: Maybe<Scalars['uuid']['output']>;
  product_links?: Maybe<Scalars['String']['output']>;
  product_status?: Maybe<Scalars['String']['output']>;
  profile_setup: Scalars['Boolean']['output'];
  stage?: Maybe<Scalars['String']['output']>;
  tagline?: Maybe<Scalars['String']['output']>;
  team_size?: Maybe<Scalars['Int']['output']>;
  tech_stack?: Maybe<Scalars['String']['output']>;
  twitter?: Maybe<Scalars['String']['output']>;
  updated_at: Scalars['timestamptz']['output'];
  verified: Scalars['Boolean']['output'];
  verified_domain?: Maybe<Scalars['String']['output']>;
  video_url?: Maybe<Scalars['String']['output']>;
  website?: Maybe<Scalars['String']['output']>;
};


/** columns and relationships of "startups" */
export type StartupsFoundersArgs = {
  path?: InputMaybe<Scalars['String']['input']>;
};

/** Boolean expression to filter rows from the table "startups". All fields are combined with a logical 'AND'. */
export type Startups_Bool_Exp = {
  _and?: InputMaybe<Array<Startups_Bool_Exp>>;
  _not?: InputMaybe<Startups_Bool_Exp>;
  _or?: InputMaybe<Array<Startups_Bool_Exp>>;
  about?: InputMaybe<String_Comparison_Exp>;
  banner_image?: InputMaybe<String_Comparison_Exp>;
  boost_count?: InputMaybe<Boost_Counts_Bool_Exp>;
  claimed?: InputMaybe<Boolean_Comparison_Exp>;
  contact_funding?: InputMaybe<String_Comparison_Exp>;
  contact_general?: InputMaybe<String_Comparison_Exp>;
  contact_talent?: InputMaybe<String_Comparison_Exp>;
  contributing_text?: InputMaybe<String_Comparison_Exp>;
  created_at?: InputMaybe<Timestamptz_Comparison_Exp>;
  current_round?: InputMaybe<String_Comparison_Exp>;
  description?: InputMaybe<String_Comparison_Exp>;
  features?: InputMaybe<String_Comparison_Exp>;
  founded_year?: InputMaybe<Int_Comparison_Exp>;
  founders?: InputMaybe<Jsonb_Comparison_Exp>;
  funding_ask?: InputMaybe<String_Comparison_Exp>;
  funding_use?: InputMaybe<String_Comparison_Exp>;
  gallery?: InputMaybe<String_Comparison_Exp>;
  github?: InputMaybe<String_Comparison_Exp>;
  id?: InputMaybe<Uuid_Comparison_Exp>;
  industry?: InputMaybe<String_Comparison_Exp>;
  instagram?: InputMaybe<String_Comparison_Exp>;
  instagram_verified?: InputMaybe<Boolean_Comparison_Exp>;
  is_hiring?: InputMaybe<Boolean_Comparison_Exp>;
  is_raising?: InputMaybe<Boolean_Comparison_Exp>;
  linkedin?: InputMaybe<String_Comparison_Exp>;
  location?: InputMaybe<String_Comparison_Exp>;
  logo_url?: InputMaybe<String_Comparison_Exp>;
  milestones?: InputMaybe<String_Comparison_Exp>;
  name?: InputMaybe<String_Comparison_Exp>;
  open_roles?: InputMaybe<String_Comparison_Exp>;
  owner_id?: InputMaybe<Uuid_Comparison_Exp>;
  product_links?: InputMaybe<String_Comparison_Exp>;
  product_status?: InputMaybe<String_Comparison_Exp>;
  profile_setup?: InputMaybe<Boolean_Comparison_Exp>;
  stage?: InputMaybe<String_Comparison_Exp>;
  tagline?: InputMaybe<String_Comparison_Exp>;
  team_size?: InputMaybe<Int_Comparison_Exp>;
  tech_stack?: InputMaybe<String_Comparison_Exp>;
  twitter?: InputMaybe<String_Comparison_Exp>;
  updated_at?: InputMaybe<Timestamptz_Comparison_Exp>;
  verified?: InputMaybe<Boolean_Comparison_Exp>;
  verified_domain?: InputMaybe<String_Comparison_Exp>;
  video_url?: InputMaybe<String_Comparison_Exp>;
  website?: InputMaybe<String_Comparison_Exp>;
};

/** Ordering options when selecting data from "startups". */
export type Startups_Order_By = {
  about?: InputMaybe<Order_By>;
  banner_image?: InputMaybe<Order_By>;
  boost_count?: InputMaybe<Boost_Counts_Order_By>;
  claimed?: InputMaybe<Order_By>;
  contact_funding?: InputMaybe<Order_By>;
  contact_general?: InputMaybe<Order_By>;
  contact_talent?: InputMaybe<Order_By>;
  contributing_text?: InputMaybe<Order_By>;
  created_at?: InputMaybe<Order_By>;
  current_round?: InputMaybe<Order_By>;
  description?: InputMaybe<Order_By>;
  features?: InputMaybe<Order_By>;
  founded_year?: InputMaybe<Order_By>;
  founders?: InputMaybe<Order_By>;
  funding_ask?: InputMaybe<Order_By>;
  funding_use?: InputMaybe<Order_By>;
  gallery?: InputMaybe<Order_By>;
  github?: InputMaybe<Order_By>;
  id?: InputMaybe<Order_By>;
  industry?: InputMaybe<Order_By>;
  instagram?: InputMaybe<Order_By>;
  instagram_verified?: InputMaybe<Order_By>;
  is_hiring?: InputMaybe<Order_By>;
  is_raising?: InputMaybe<Order_By>;
  linkedin?: InputMaybe<Order_By>;
  location?: InputMaybe<Order_By>;
  logo_url?: InputMaybe<Order_By>;
  milestones?: InputMaybe<Order_By>;
  name?: InputMaybe<Order_By>;
  open_roles?: InputMaybe<Order_By>;
  owner_id?: InputMaybe<Order_By>;
  product_links?: InputMaybe<Order_By>;
  product_status?: InputMaybe<Order_By>;
  profile_setup?: InputMaybe<Order_By>;
  stage?: InputMaybe<Order_By>;
  tagline?: InputMaybe<Order_By>;
  team_size?: InputMaybe<Order_By>;
  tech_stack?: InputMaybe<Order_By>;
  twitter?: InputMaybe<Order_By>;
  updated_at?: InputMaybe<Order_By>;
  verified?: InputMaybe<Order_By>;
  verified_domain?: InputMaybe<Order_By>;
  video_url?: InputMaybe<Order_By>;
  website?: InputMaybe<Order_By>;
};

/** select columns of table "startups" */
export enum Startups_Select_Column {
  /** column name */
  About = 'about',
  /** column name */
  BannerImage = 'banner_image',
  /** column name */
  Claimed = 'claimed',
  /** column name */
  ContactFunding = 'contact_funding',
  /** column name */
  ContactGeneral = 'contact_general',
  /** column name */
  ContactTalent = 'contact_talent',
  /** column name */
  ContributingText = 'contributing_text',
  /** column name */
  CreatedAt = 'created_at',
  /** column name */
  CurrentRound = 'current_round',
  /** column name */
  Description = 'description',
  /** column name */
  Features = 'features',
  /** column name */
  FoundedYear = 'founded_year',
  /** column name */
  Founders = 'founders',
  /** column name */
  FundingAsk = 'funding_ask',
  /** column name */
  FundingUse = 'funding_use',
  /** column name */
  Gallery = 'gallery',
  /** column name */
  Github = 'github',
  /** column name */
  Id = 'id',
  /** column name */
  Industry = 'industry',
  /** column name */
  Instagram = 'instagram',
  /** column name */
  InstagramVerified = 'instagram_verified',
  /** column name */
  IsHiring = 'is_hiring',
  /** column name */
  IsRaising = 'is_raising',
  /** column name */
  Linkedin = 'linkedin',
  /** column name */
  Location = 'location',
  /** column name */
  LogoUrl = 'logo_url',
  /** column name */
  Milestones = 'milestones',
  /** column name */
  Name = 'name',
  /** column name */
  OpenRoles = 'open_roles',
  /** column name */
  OwnerId = 'owner_id',
  /** column name */
  ProductLinks = 'product_links',
  /** column name */
  ProductStatus = 'product_status',
  /** column name */
  ProfileSetup = 'profile_setup',
  /** column name */
  Stage = 'stage',
  /** column name */
  Tagline = 'tagline',
  /** column name */
  TeamSize = 'team_size',
  /** column name */
  TechStack = 'tech_stack',
  /** column name */
  Twitter = 'twitter',
  /** column name */
  UpdatedAt = 'updated_at',
  /** column name */
  Verified = 'verified',
  /** column name */
  VerifiedDomain = 'verified_domain',
  /** column name */
  VideoUrl = 'video_url',
  /** column name */
  Website = 'website'
}

/** Streaming cursor of the table "startups" */
export type Startups_Stream_Cursor_Input = {
  /** Stream column input with initial value */
  initial_value: Startups_Stream_Cursor_Value_Input;
  /** cursor ordering */
  ordering?: InputMaybe<Cursor_Ordering>;
};

/** Initial value of the column from where the streaming should start */
export type Startups_Stream_Cursor_Value_Input = {
  about?: InputMaybe<Scalars['String']['input']>;
  banner_image?: InputMaybe<Scalars['String']['input']>;
  claimed?: InputMaybe<Scalars['Boolean']['input']>;
  contact_funding?: InputMaybe<Scalars['String']['input']>;
  contact_general?: InputMaybe<Scalars['String']['input']>;
  contact_talent?: InputMaybe<Scalars['String']['input']>;
  contributing_text?: InputMaybe<Scalars['String']['input']>;
  created_at?: InputMaybe<Scalars['timestamptz']['input']>;
  current_round?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  features?: InputMaybe<Scalars['String']['input']>;
  founded_year?: InputMaybe<Scalars['Int']['input']>;
  founders?: InputMaybe<Scalars['jsonb']['input']>;
  funding_ask?: InputMaybe<Scalars['String']['input']>;
  funding_use?: InputMaybe<Scalars['String']['input']>;
  gallery?: InputMaybe<Scalars['String']['input']>;
  github?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['uuid']['input']>;
  industry?: InputMaybe<Scalars['String']['input']>;
  instagram?: InputMaybe<Scalars['String']['input']>;
  instagram_verified?: InputMaybe<Scalars['Boolean']['input']>;
  is_hiring?: InputMaybe<Scalars['Boolean']['input']>;
  is_raising?: InputMaybe<Scalars['Boolean']['input']>;
  linkedin?: InputMaybe<Scalars['String']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  logo_url?: InputMaybe<Scalars['String']['input']>;
  milestones?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  open_roles?: InputMaybe<Scalars['String']['input']>;
  owner_id?: InputMaybe<Scalars['uuid']['input']>;
  product_links?: InputMaybe<Scalars['String']['input']>;
  product_status?: InputMaybe<Scalars['String']['input']>;
  profile_setup?: InputMaybe<Scalars['Boolean']['input']>;
  stage?: InputMaybe<Scalars['String']['input']>;
  tagline?: InputMaybe<Scalars['String']['input']>;
  team_size?: InputMaybe<Scalars['Int']['input']>;
  tech_stack?: InputMaybe<Scalars['String']['input']>;
  twitter?: InputMaybe<Scalars['String']['input']>;
  updated_at?: InputMaybe<Scalars['timestamptz']['input']>;
  verified?: InputMaybe<Scalars['Boolean']['input']>;
  verified_domain?: InputMaybe<Scalars['String']['input']>;
  video_url?: InputMaybe<Scalars['String']['input']>;
  website?: InputMaybe<Scalars['String']['input']>;
};

export type Subscription_Root = {
  __typename?: 'subscription_root';
  /** fetch data from the table: "boost_counts" */
  boost_counts: Array<Boost_Counts>;
  /** fetch data from the table in a streaming manner: "boost_counts" */
  boost_counts_stream: Array<Boost_Counts>;
  /** fetch data from the table: "boosts" */
  boosts: Array<Boosts>;
  /** fetch data from the table in a streaming manner: "boosts" */
  boosts_stream: Array<Boosts>;
  /** fetch data from the table: "favorites" */
  favorites: Array<Favorites>;
  /** fetch data from the table in a streaming manner: "favorites" */
  favorites_stream: Array<Favorites>;
  /** fetch data from the table: "startups" */
  startups: Array<Startups>;
  /** fetch data from the table: "startups" using primary key columns */
  startups_by_pk?: Maybe<Startups>;
  /** fetch data from the table in a streaming manner: "startups" */
  startups_stream: Array<Startups>;
};


export type Subscription_RootBoost_CountsArgs = {
  distinct_on?: InputMaybe<Array<Boost_Counts_Select_Column>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  order_by?: InputMaybe<Array<Boost_Counts_Order_By>>;
  where?: InputMaybe<Boost_Counts_Bool_Exp>;
};


export type Subscription_RootBoost_Counts_StreamArgs = {
  batch_size: Scalars['Int']['input'];
  cursor: Array<InputMaybe<Boost_Counts_Stream_Cursor_Input>>;
  where?: InputMaybe<Boost_Counts_Bool_Exp>;
};


export type Subscription_RootBoostsArgs = {
  distinct_on?: InputMaybe<Array<Boosts_Select_Column>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  order_by?: InputMaybe<Array<Boosts_Order_By>>;
  where?: InputMaybe<Boosts_Bool_Exp>;
};


export type Subscription_RootBoosts_StreamArgs = {
  batch_size: Scalars['Int']['input'];
  cursor: Array<InputMaybe<Boosts_Stream_Cursor_Input>>;
  where?: InputMaybe<Boosts_Bool_Exp>;
};


export type Subscription_RootFavoritesArgs = {
  distinct_on?: InputMaybe<Array<Favorites_Select_Column>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  order_by?: InputMaybe<Array<Favorites_Order_By>>;
  where?: InputMaybe<Favorites_Bool_Exp>;
};


export type Subscription_RootFavorites_StreamArgs = {
  batch_size: Scalars['Int']['input'];
  cursor: Array<InputMaybe<Favorites_Stream_Cursor_Input>>;
  where?: InputMaybe<Favorites_Bool_Exp>;
};


export type Subscription_RootStartupsArgs = {
  distinct_on?: InputMaybe<Array<Startups_Select_Column>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  order_by?: InputMaybe<Array<Startups_Order_By>>;
  where?: InputMaybe<Startups_Bool_Exp>;
};


export type Subscription_RootStartups_By_PkArgs = {
  id: Scalars['uuid']['input'];
};


export type Subscription_RootStartups_StreamArgs = {
  batch_size: Scalars['Int']['input'];
  cursor: Array<InputMaybe<Startups_Stream_Cursor_Input>>;
  where?: InputMaybe<Startups_Bool_Exp>;
};

/** Boolean expression to compare columns of type "timestamptz". All fields are combined with logical 'AND'. */
export type Timestamptz_Comparison_Exp = {
  _eq?: InputMaybe<Scalars['timestamptz']['input']>;
  _gt?: InputMaybe<Scalars['timestamptz']['input']>;
  _gte?: InputMaybe<Scalars['timestamptz']['input']>;
  _in?: InputMaybe<Array<Scalars['timestamptz']['input']>>;
  _is_null?: InputMaybe<Scalars['Boolean']['input']>;
  _lt?: InputMaybe<Scalars['timestamptz']['input']>;
  _lte?: InputMaybe<Scalars['timestamptz']['input']>;
  _neq?: InputMaybe<Scalars['timestamptz']['input']>;
  _nin?: InputMaybe<Array<Scalars['timestamptz']['input']>>;
};

/** Boolean expression to compare columns of type "uuid". All fields are combined with logical 'AND'. */
export type Uuid_Comparison_Exp = {
  _eq?: InputMaybe<Scalars['uuid']['input']>;
  _gt?: InputMaybe<Scalars['uuid']['input']>;
  _gte?: InputMaybe<Scalars['uuid']['input']>;
  _in?: InputMaybe<Array<Scalars['uuid']['input']>>;
  _is_null?: InputMaybe<Scalars['Boolean']['input']>;
  _lt?: InputMaybe<Scalars['uuid']['input']>;
  _lte?: InputMaybe<Scalars['uuid']['input']>;
  _neq?: InputMaybe<Scalars['uuid']['input']>;
  _nin?: InputMaybe<Array<Scalars['uuid']['input']>>;
};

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

/** Boolean expression to filter rows from the table "startups". All fields are combined with a logical 'AND'. */
export type Startups_Bool_Exp = {
  _and?: Array<Startups_Bool_Exp> | null | undefined;
  _not?: Startups_Bool_Exp | null | undefined;
  _or?: Array<Startups_Bool_Exp> | null | undefined;
  about?: String_Comparison_Exp | null | undefined;
  banner_image?: String_Comparison_Exp | null | undefined;
  boost_count?: Boost_Counts_Bool_Exp | null | undefined;
  claimed?: Boolean_Comparison_Exp | null | undefined;
  contact_funding?: String_Comparison_Exp | null | undefined;
  contact_general?: String_Comparison_Exp | null | undefined;
  contact_talent?: String_Comparison_Exp | null | undefined;
  contributing_text?: String_Comparison_Exp | null | undefined;
  created_at?: Timestamptz_Comparison_Exp | null | undefined;
  current_round?: String_Comparison_Exp | null | undefined;
  description?: String_Comparison_Exp | null | undefined;
  features?: String_Comparison_Exp | null | undefined;
  founded_year?: Int_Comparison_Exp | null | undefined;
  founders?: Jsonb_Comparison_Exp | null | undefined;
  funding_ask?: String_Comparison_Exp | null | undefined;
  funding_use?: String_Comparison_Exp | null | undefined;
  gallery?: String_Comparison_Exp | null | undefined;
  github?: String_Comparison_Exp | null | undefined;
  id?: Uuid_Comparison_Exp | null | undefined;
  industry?: String_Comparison_Exp | null | undefined;
  instagram?: String_Comparison_Exp | null | undefined;
  instagram_verified?: Boolean_Comparison_Exp | null | undefined;
  is_hiring?: Boolean_Comparison_Exp | null | undefined;
  is_raising?: Boolean_Comparison_Exp | null | undefined;
  linkedin?: String_Comparison_Exp | null | undefined;
  location?: String_Comparison_Exp | null | undefined;
  logo_url?: String_Comparison_Exp | null | undefined;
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


export type DirectoryQuery = { startups: Array<{ id: string, name: string, owner_id: string | null, profile_setup: boolean, claimed: boolean, verified: boolean, verified_domain: string | null, instagram_verified: boolean, tagline: string | null, description: string | null, about: string | null, video_url: string | null, milestones: string | null, website: string | null, logo_url: string | null, stage: string | null, industry: string | null, team_size: number | null, location: string | null, founded_year: number | null, tech_stack: string | null, banner_image: string | null, product_links: string | null, gallery: string | null, product_status: string | null, features: string | null, founders: unknown, linkedin: string | null, twitter: string | null, github: string | null, instagram: string | null, is_raising: boolean, current_round: string | null, funding_ask: string | null, funding_use: string | null, is_hiring: boolean, open_roles: string | null, contributing_text: string | null, contact_general: string | null, contact_funding: string | null, contact_talent: string | null, created_at: string, updated_at: string, boost_count: { total: number | null } | null }> };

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


export const DirectoryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"Directory"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"filter"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"startups_bool_exp"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startups"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"profile_setup"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"BooleanValue","value":true}}]}},{"kind":"ObjectField","name":{"kind":"Name","value":"_and"},"value":{"kind":"ListValue","values":[{"kind":"Variable","name":{"kind":"Name","value":"filter"}}]}}]}},{"kind":"Argument","name":{"kind":"Name","value":"order_by"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"created_at"},"value":{"kind":"EnumValue","value":"desc"}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"owner_id"}},{"kind":"Field","name":{"kind":"Name","value":"profile_setup"}},{"kind":"Field","name":{"kind":"Name","value":"claimed"}},{"kind":"Field","name":{"kind":"Name","value":"verified"}},{"kind":"Field","name":{"kind":"Name","value":"verified_domain"}},{"kind":"Field","name":{"kind":"Name","value":"instagram_verified"}},{"kind":"Field","name":{"kind":"Name","value":"tagline"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"video_url"}},{"kind":"Field","name":{"kind":"Name","value":"milestones"}},{"kind":"Field","name":{"kind":"Name","value":"website"}},{"kind":"Field","name":{"kind":"Name","value":"logo_url"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"industry"}},{"kind":"Field","name":{"kind":"Name","value":"team_size"}},{"kind":"Field","name":{"kind":"Name","value":"location"}},{"kind":"Field","name":{"kind":"Name","value":"founded_year"}},{"kind":"Field","name":{"kind":"Name","value":"tech_stack"}},{"kind":"Field","name":{"kind":"Name","value":"banner_image"}},{"kind":"Field","name":{"kind":"Name","value":"product_links"}},{"kind":"Field","name":{"kind":"Name","value":"gallery"}},{"kind":"Field","name":{"kind":"Name","value":"product_status"}},{"kind":"Field","name":{"kind":"Name","value":"features"}},{"kind":"Field","name":{"kind":"Name","value":"founders"}},{"kind":"Field","name":{"kind":"Name","value":"linkedin"}},{"kind":"Field","name":{"kind":"Name","value":"twitter"}},{"kind":"Field","name":{"kind":"Name","value":"github"}},{"kind":"Field","name":{"kind":"Name","value":"instagram"}},{"kind":"Field","name":{"kind":"Name","value":"is_raising"}},{"kind":"Field","name":{"kind":"Name","value":"current_round"}},{"kind":"Field","name":{"kind":"Name","value":"funding_ask"}},{"kind":"Field","name":{"kind":"Name","value":"funding_use"}},{"kind":"Field","name":{"kind":"Name","value":"is_hiring"}},{"kind":"Field","name":{"kind":"Name","value":"open_roles"}},{"kind":"Field","name":{"kind":"Name","value":"contributing_text"}},{"kind":"Field","name":{"kind":"Name","value":"contact_general"}},{"kind":"Field","name":{"kind":"Name","value":"contact_funding"}},{"kind":"Field","name":{"kind":"Name","value":"contact_talent"}},{"kind":"Field","name":{"kind":"Name","value":"created_at"}},{"kind":"Field","name":{"kind":"Name","value":"updated_at"}},{"kind":"Field","name":{"kind":"Name","value":"boost_count"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]}}]} as unknown as DocumentNode<DirectoryQuery, DirectoryQueryVariables>;
export const MyEngagementDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyEngagement"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"favorites"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startup_id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"boosts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startup_id"}}]}}]}}]} as unknown as DocumentNode<MyEngagementQuery, MyEngagementQueryVariables>;
export const FavoriteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Favorite"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"insert_favorites_one"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"object"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startup_id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startup_id"}}]}}]}}]} as unknown as DocumentNode<FavoriteMutation, FavoriteMutationVariables>;
export const UnfavoriteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Unfavorite"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete_favorites"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"where"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startup_id"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"_eq"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"affected_rows"}}]}}]}}]} as unknown as DocumentNode<UnfavoriteMutation, UnfavoriteMutationVariables>;
export const BoostDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Boost"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"uuid"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"insert_boosts_one"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"object"},"value":{"kind":"ObjectValue","fields":[{"kind":"ObjectField","name":{"kind":"Name","value":"startup_id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startup_id"}}]}}]}}]} as unknown as DocumentNode<BoostMutation, BoostMutationVariables>;