-- We own the function, not the Nhost-managed table holding its trigger.
DROP FUNCTION public.reserve_profile_file() CASCADE;
DROP TRIGGER sync_profile_assets ON public.startups;
DROP FUNCTION public.sync_profile_assets();
DROP TABLE public.startup_assets;
DROP FUNCTION public.release_profile_file();
DROP FUNCTION public.profile_images(public.startups);
ALTER TABLE public.startups DROP CONSTRAINT valid_profile_media,
  ADD COLUMN logo_url text, ADD COLUMN banner_image text, ADD COLUMN gallery text;
DROP FUNCTION public.valid_profile_media(jsonb,jsonb);
ALTER TABLE public.startups DISABLE TRIGGER before_profile_edit;
UPDATE public.startups SET logo_url = 'nhost://' || (media->>'logo'),
  banner_image = 'nhost://' || (media->>'banner'),
  gallery = coalesce((SELECT jsonb_agg('nhost://' || v ORDER BY n)::text
    FROM jsonb_array_elements_text(media->'gallery') WITH ORDINALITY a(v,n)), '[]'),
  founders = coalesce((SELECT jsonb_agg(CASE WHEN media->'founders' ? (p->>'id')
    THEN p || jsonb_build_object('photo_url','nhost://' || (media->'founders'->>(p->>'id')))
    ELSE p END ORDER BY n) FROM jsonb_array_elements(founders) WITH ORDINALITY a(p,n)), '[]');
ALTER TABLE public.startups ENABLE TRIGGER before_profile_edit;
ALTER TABLE public.startups DROP COLUMN media,
  ADD CONSTRAINT startups_founders_check CHECK (jsonb_typeof(founders) = 'array');
CREATE FUNCTION public.profile_images(p public.startups) RETURNS SETOF text
LANGUAGE sql STABLE AS $$
  SELECT p.logo_url UNION SELECT p.banner_image
  UNION SELECT jsonb_array_elements_text(coalesce(nullif(p.gallery, '')::jsonb, '[]'))
  UNION SELECT f->>'photo_url' FROM jsonb_array_elements(p.founders) f
$$;
CREATE OR REPLACE FUNCTION public.validate_profile_images() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  images jsonb := coalesce(nullif(NEW.gallery, '')::jsonb, '[]');
  ref text;
  -- Unclaimed profiles can be edited by an admin other than the custodian.
  -- Only reuse existing references or attach the actual editor's uploads.
  uploader uuid := CASE WHEN NEW.claimed THEN NEW.owner_id ELSE
    (nullif(current_setting('hasura.user', true), '')::json ->> 'x-hasura-user-id')::uuid
  END;
BEGIN
  IF jsonb_typeof(images) <> 'array' OR jsonb_array_length(images) > 4 OR
     EXISTS (SELECT FROM jsonb_array_elements(images) i WHERE jsonb_typeof(i) <> 'string') OR
     jsonb_array_length(NEW.founders) > 5 OR EXISTS (
       SELECT FROM jsonb_array_elements(NEW.founders) f
       WHERE jsonb_typeof(f->'name') IS DISTINCT FROM 'string'
          OR jsonb_typeof(f->'photo_url') <> 'string'
          OR jsonb_typeof(f->'linkedin') <> 'string'
     ) THEN
    RAISE EXCEPTION 'Invalid profile media';
  END IF;
  FOR ref IN SELECT public.profile_images(NEW) LOOP
    CONTINUE WHEN ref IS NULL OR ref = '';
    IF ref !~ '^nhost://[0-9a-f-]{36}$' OR NOT EXISTS (
      SELECT FROM storage.files f WHERE f.id = substr(ref, 9)::uuid
        AND f.bucket_id = 'profiles' AND f.is_uploaded AND f.mime_type = 'image/jpeg'
        AND (f.uploaded_by_user_id = uploader OR ref IN (SELECT public.profile_images(OLD)))
    ) THEN RAISE EXCEPTION 'Image not available for this profile'; END IF;
  END LOOP;
  RETURN NEW;
END $$;
CREATE TRIGGER validate_profile_images BEFORE UPDATE OF logo_url, banner_image, gallery, founders ON public.startups
  FOR EACH ROW EXECUTE FUNCTION public.validate_profile_images();
