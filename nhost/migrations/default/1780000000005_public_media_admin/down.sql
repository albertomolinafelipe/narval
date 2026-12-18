DROP FUNCTION public.transfer_startup(uuid, uuid, json);
DELETE FROM auth.user_roles WHERE role = 'narval_admin';
DELETE FROM auth.roles WHERE role = 'narval_admin';
DROP TRIGGER validate_profile_images ON public.startups;
DROP FUNCTION public.validate_profile_images();
CREATE TABLE public.startup_assets (
  startup_id uuid NOT NULL REFERENCES public.startups ON DELETE CASCADE,
  file_id uuid NOT NULL REFERENCES storage.files ON DELETE CASCADE,
  PRIMARY KEY (startup_id, file_id)
);
CREATE INDEX startup_assets_file ON public.startup_assets(file_id);
INSERT INTO public.startup_assets (startup_id, file_id)
  SELECT s.id, f.id FROM public.startups s CROSS JOIN LATERAL public.profile_images(s) r(ref)
  JOIN storage.files f ON r.ref = 'nhost://' || f.id::text AND f.bucket_id = 'profiles';
DROP FUNCTION public.profile_images(public.startups);
CREATE FUNCTION public.sync_profile_assets() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  images jsonb := coalesce(nullif(NEW.gallery, '')::jsonb, '[]');
  ref text;
  asset uuid;
  keep uuid[] := '{}';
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

  FOR ref IN SELECT NEW.logo_url UNION SELECT NEW.banner_image
    UNION SELECT jsonb_array_elements_text(images)
    UNION SELECT f->>'photo_url' FROM jsonb_array_elements(NEW.founders) f
  LOOP
    CONTINUE WHEN ref IS NULL OR ref = '';
    IF ref !~ '^nhost://[0-9a-f-]{36}$' THEN RAISE EXCEPTION 'Invalid image reference'; END IF;
    asset := substr(ref, 9)::uuid;
    IF NOT EXISTS (
      SELECT FROM storage.files f WHERE f.id = asset AND f.bucket_id = 'profiles'
        AND f.is_uploaded AND f.mime_type = 'image/jpeg'
        AND (f.uploaded_by_user_id = NEW.owner_id OR EXISTS (
          SELECT FROM public.startup_assets a WHERE a.startup_id = NEW.id AND a.file_id = asset
        ))
    ) THEN RAISE EXCEPTION 'Image not available for this profile'; END IF;
    keep := array_append(keep, asset);
  END LOOP;
  DELETE FROM public.startup_assets WHERE startup_id = NEW.id AND NOT (file_id = ANY(keep));
  INSERT INTO public.startup_assets (startup_id, file_id)
    SELECT NEW.id, unnest(keep) ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER sync_profile_assets AFTER UPDATE OF logo_url, banner_image, gallery, founders ON public.startups
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_assets();
