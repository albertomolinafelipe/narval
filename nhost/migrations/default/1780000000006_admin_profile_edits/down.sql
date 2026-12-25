CREATE OR REPLACE FUNCTION public.validate_profile_images() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  images jsonb := coalesce(nullif(NEW.gallery, '')::jsonb, '[]');
  ref text;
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
        AND (f.uploaded_by_user_id = NEW.owner_id OR ref IN (SELECT public.profile_images(OLD)))
    ) THEN RAISE EXCEPTION 'Image not available for this profile'; END IF;
  END LOOP;
  RETURN NEW;
END $$;
