ALTER TABLE public.startups ADD COLUMN first_published_at timestamptz;

-- Historical publication times are unknown. Use a single timestamp for all
-- existing listings, without changing their profile edit timestamps.
ALTER TABLE public.startups DISABLE TRIGGER before_profile_edit;
UPDATE public.startups SET first_published_at = statement_timestamp() WHERE profile_setup;
ALTER TABLE public.startups ENABLE TRIGGER before_profile_edit;

CREATE FUNCTION public.record_first_publication() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.first_published_at := CASE
    WHEN TG_OP = 'UPDATE' AND OLD.first_published_at IS NOT NULL THEN OLD.first_published_at
    WHEN NEW.profile_setup THEN clock_timestamp()
  END;
  RETURN NEW;
END $$;
CREATE TRIGGER record_first_publication BEFORE INSERT OR UPDATE OF profile_setup, first_published_at
  ON public.startups FOR EACH ROW EXECUTE FUNCTION public.record_first_publication();

CREATE INDEX startups_publication_order ON public.startups (first_published_at, created_at, id)
  WHERE first_published_at IS NOT NULL;

-- Rank before visibility filtering. Only deletion, not unpublishing, frees a place.
CREATE VIEW public.early_adopters AS
  SELECT id AS startup_id,
    (row_number() OVER (ORDER BY first_published_at, created_at, id))::integer AS position
  FROM public.startups WHERE first_published_at IS NOT NULL
  ORDER BY first_published_at, created_at, id LIMIT 50;

CREATE VIEW public.early_adopter_progress AS
  SELECT count(*)::integer AS issued FROM public.early_adopters;
