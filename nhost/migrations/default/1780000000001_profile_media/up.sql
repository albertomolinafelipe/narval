ALTER TABLE public.startups ALTER COLUMN owner_id DROP NOT NULL;
ALTER TABLE public.startups ADD CONSTRAINT claimed_requires_owner CHECK (NOT claimed OR owner_id IS NOT NULL);
INSERT INTO storage.buckets (id) VALUES ('profiles');
CREATE TABLE public.startup_assets (
  startup_id uuid NOT NULL REFERENCES public.startups ON DELETE CASCADE,
  file_id uuid NOT NULL REFERENCES storage.files ON DELETE CASCADE,
  PRIMARY KEY (startup_id, file_id)
);
CREATE INDEX startup_assets_file ON public.startup_assets(file_id);
