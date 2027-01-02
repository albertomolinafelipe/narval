ALTER TABLE public.startups
  DROP COLUMN IF EXISTS has_pitch_deck,
  DROP COLUMN IF EXISTS has_financials;
