CREATE TABLE public.startups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id),
  name text NOT NULL UNIQUE,
  profile_setup boolean NOT NULL DEFAULT false,
  claimed boolean NOT NULL DEFAULT false,
  verified boolean NOT NULL DEFAULT false,
  verified_domain text,
  instagram_verified boolean NOT NULL DEFAULT false,
  tagline text, description text, about text, video_url text, milestones text,
  website text, logo_url text, stage text, industry text, team_size integer,
  location text, founded_year integer, tech_stack text, banner_image text,
  product_links text, gallery text, product_status text, features text,
  founders jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(founders) = 'array'),
  linkedin text, twitter text, github text, instagram text,
  is_raising boolean NOT NULL DEFAULT false, current_round text, funding_ask text, funding_use text,
  is_hiring boolean NOT NULL DEFAULT false, open_roles text, contributing_text text,
  contact_general text, contact_funding text, contact_talent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX startups_claimed_owner ON public.startups(owner_id) WHERE claimed;
CREATE UNIQUE INDEX startups_verified_domain ON public.startups(verified_domain) WHERE verified;
