-- Whether a startup has the two documents an investor always asks for.
-- A flag, not a link: the document itself goes to whoever the founder
-- chooses, through the contact already on the profile. Nothing here is
-- public but the fact that it exists.
ALTER TABLE public.startups
  ADD COLUMN has_pitch_deck boolean NOT NULL DEFAULT false,
  ADD COLUMN has_financials boolean NOT NULL DEFAULT false;
