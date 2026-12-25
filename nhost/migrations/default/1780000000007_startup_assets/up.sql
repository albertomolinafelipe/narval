-- Storage 0.17 queues object cleanup transactionally when file metadata is deleted.
DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_trigger WHERE tgrelid = 'storage.files'::regclass
                 AND tgname = 'enqueue_file_cleanup' AND tgenabled IN ('O','A')) THEN
    RAISE EXCEPTION 'Nhost Storage cleanup trigger required';
  END IF;
END $$;
DROP TRIGGER validate_profile_images ON public.startups;
DROP FUNCTION public.validate_profile_images();
DROP FUNCTION public.profile_images(public.startups);
-- Fresh installations need no preparation. Refuse to discard unconverted rows
-- or changes made since scripts/prepare-profile-media.sql was run.
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS media jsonb,
  ADD COLUMN IF NOT EXISTS prepared_founders jsonb,
  ADD COLUMN IF NOT EXISTS media_source_updated_at timestamptz;
DO $$ BEGIN
  IF EXISTS (SELECT FROM public.startups WHERE media IS NULL OR prepared_founders IS NULL
             OR media_source_updated_at IS DISTINCT FROM updated_at) THEN
    RAISE EXCEPTION 'Pause edits and run scripts/prepare-profile-media.sql before migrating';
  END IF;
END $$;
ALTER TABLE public.startups DROP COLUMN logo_url, DROP COLUMN banner_image, DROP COLUMN gallery,
  DROP COLUMN founders, DROP COLUMN media_source_updated_at,
  ALTER COLUMN media SET NOT NULL,
  ALTER COLUMN media SET DEFAULT '{"logo":null,"banner":null,"gallery":[],"founders":{}}',
  ALTER COLUMN prepared_founders SET NOT NULL, ALTER COLUMN prepared_founders SET DEFAULT '[]';
ALTER TABLE public.startups RENAME COLUMN prepared_founders TO founders;

CREATE FUNCTION public.valid_profile_media(m jsonb, people jsonb) RETURNS boolean
LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE
  pattern constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$';
  keys constant text[] := ARRAY['logo','banner','gallery','founders'];
BEGIN
  IF jsonb_typeof(m) <> 'object' OR NOT (m ?& keys) OR m - keys <> '{}'
    OR jsonb_typeof(m->'gallery') <> 'array' OR jsonb_typeof(m->'founders') <> 'object'
    OR jsonb_typeof(people) <> 'array' THEN RETURN false; END IF;
  RETURN jsonb_array_length(m->'gallery') <= 4 AND jsonb_array_length(people) <= 5
    AND jsonb_array_length(people) = (SELECT count(DISTINCT p->>'id') FROM jsonb_array_elements(people) p)
    AND NOT EXISTS (SELECT FROM jsonb_array_elements(people) p WHERE
      p->>'id' !~ pattern OR jsonb_typeof(p->'name') IS DISTINCT FROM 'string'
      OR jsonb_typeof(p->'linkedin') <> 'string' OR p ? 'photo_url')
    AND NOT EXISTS (SELECT FROM jsonb_object_keys(m->'founders') k
      WHERE NOT people @> jsonb_build_array(jsonb_build_object('id',k)))
    AND NOT EXISTS (SELECT FROM (
      SELECT m->'logo' AS v WHERE m->'logo' <> 'null'
      UNION ALL SELECT m->'banner' WHERE m->'banner' <> 'null'
      UNION ALL SELECT value FROM jsonb_array_elements(m->'gallery')
      UNION ALL SELECT value FROM jsonb_each(m->'founders')
    ) refs WHERE jsonb_typeof(v) <> 'string' OR (v #>> '{}') !~ pattern);
END $$;
ALTER TABLE public.startups ADD CONSTRAINT valid_profile_media CHECK (public.valid_profile_media(media, founders));

CREATE FUNCTION public.profile_images(p public.startups) RETURNS SETOF uuid LANGUAGE sql STABLE AS $$
  SELECT (p.media->>'logo')::uuid UNION SELECT (p.media->>'banner')::uuid
  UNION SELECT value::uuid FROM jsonb_array_elements_text(p.media->'gallery')
  UNION SELECT value::uuid FROM jsonb_each_text(p.media->'founders')
$$;

-- Private index, not tracked by Hasura. Imported files may have several links.
CREATE TABLE public.startup_assets (
  startup_id uuid NOT NULL REFERENCES public.startups ON DELETE CASCADE,
  file_id uuid NOT NULL REFERENCES storage.files ON DELETE CASCADE,
  pending boolean NOT NULL DEFAULT false,
  PRIMARY KEY (startup_id, file_id)
);
CREATE INDEX startup_assets_file ON public.startup_assets(file_id);
INSERT INTO public.startup_assets(startup_id, file_id)
  SELECT s.id, f FROM public.startups s, public.profile_images(s) f WHERE f IS NOT NULL;
DO $$ BEGIN
  IF EXISTS (SELECT FROM public.startup_assets a JOIN storage.files f ON f.id = a.file_id
    WHERE f.bucket_id <> 'profiles' OR f.is_uploaded IS NOT TRUE OR f.mime_type IS DISTINCT FROM 'image/jpeg') THEN
    RAISE EXCEPTION 'Invalid existing profile file';
  END IF;
END $$;

-- Reserve uploads before the editor saves, including cancellable founder drafts.
CREATE FUNCTION public.reserve_profile_file() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target uuid := substring(NEW.name FROM '^([0-9a-f-]{36})[.]jpg$')::uuid;
BEGIN
  IF NOT EXISTS (SELECT FROM public.startups s WHERE s.id = target AND (
    (s.claimed AND s.owner_id = NEW.uploaded_by_user_id) OR
    (NOT s.claimed AND EXISTS (SELECT FROM auth.user_roles r
      WHERE r.user_id = NEW.uploaded_by_user_id AND r.role = 'narval_admin')))) THEN
    RAISE EXCEPTION 'Invalid startup upload target';
  END IF;
  INSERT INTO public.startup_assets VALUES (target, NEW.id, true);
  RETURN NEW;
END $$;
CREATE TRIGGER reserve_profile_file AFTER INSERT ON storage.files FOR EACH ROW
  WHEN (NEW.bucket_id = 'profiles' AND NEW.uploaded_by_user_id IS NOT NULL)
  EXECUTE FUNCTION public.reserve_profile_file();

CREATE FUNCTION public.sync_profile_assets() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  asset uuid;
  keep uuid[] := ARRAY(SELECT f FROM public.profile_images(NEW) f WHERE f IS NOT NULL ORDER BY f);
  editor uuid := (nullif(current_setting('hasura.user', true), '')::json ->> 'x-hasura-user-id')::uuid;
BEGIN
  FOREACH asset IN ARRAY keep LOOP
    -- Only privileged imports can insert profiles with existing photos.
    PERFORM FROM storage.files f WHERE f.id = asset AND f.bucket_id = 'profiles'
      AND f.is_uploaded AND f.mime_type = 'image/jpeg' AND (TG_OP = 'INSERT' OR EXISTS (
        SELECT FROM public.startup_assets a WHERE a.startup_id = NEW.id AND a.file_id = asset
          AND (NOT a.pending OR f.uploaded_by_user_id = editor))) FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Image not available for this profile'; END IF;
    INSERT INTO public.startup_assets(startup_id, file_id) VALUES (NEW.id, asset)
      ON CONFLICT (startup_id, file_id) DO UPDATE SET pending = false WHERE startup_assets.pending;
  END LOOP;
  DELETE FROM public.startup_assets WHERE startup_id = NEW.id AND NOT pending AND file_id <> ALL(keep);
  RETURN NEW;
END $$;
CREATE TRIGGER sync_profile_assets AFTER INSERT OR UPDATE OF media, founders ON public.startups
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_assets();

CREATE FUNCTION public.release_profile_file() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  -- Serialize last-link checks with other releases and imports of the same file.
  PERFORM FROM storage.files WHERE id = OLD.file_id FOR UPDATE;
  DELETE FROM storage.files WHERE id = OLD.file_id AND bucket_id = 'profiles'
    AND NOT EXISTS (SELECT FROM public.startup_assets WHERE file_id = OLD.file_id);
  RETURN OLD;
END $$;
CREATE TRIGGER release_profile_file AFTER DELETE ON public.startup_assets
  FOR EACH ROW EXECUTE FUNCTION public.release_profile_file();
