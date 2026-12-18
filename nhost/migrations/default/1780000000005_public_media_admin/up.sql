DROP TRIGGER sync_profile_assets ON public.startups;
DROP FUNCTION public.sync_profile_assets();
DROP TABLE public.startup_assets;

-- Keep validation, not a second copy of profile references. Old images may
-- have been uploaded by the importer or a previous owner before a transfer.
CREATE FUNCTION public.profile_images(p public.startups) RETURNS SETOF text
LANGUAGE sql STABLE AS $$
  SELECT p.logo_url UNION SELECT p.banner_image
  UNION SELECT jsonb_array_elements_text(coalesce(nullif(p.gallery, '')::jsonb, '[]'))
  UNION SELECT f->>'photo_url' FROM jsonb_array_elements(p.founders) f
$$;

CREATE FUNCTION public.validate_profile_images() RETURNS trigger LANGUAGE plpgsql AS $$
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
CREATE TRIGGER validate_profile_images BEFORE UPDATE OF logo_url, banner_image, gallery, founders ON public.startups
  FOR EACH ROW EXECUTE FUNCTION public.validate_profile_images();

INSERT INTO auth.roles (role) VALUES ('narval_admin');

-- Only the current custodian can hand off a published, unclaimed profile.
-- The partial unique index prevents giving anyone a second claimed startup.
CREATE FUNCTION public.transfer_startup(startup uuid, recipient uuid, hasura_session json)
RETURNS SETOF public.startups LANGUAGE sql VOLATILE AS $$
  UPDATE public.startups s SET owner_id = recipient, claimed = true
  WHERE s.id = startup AND s.profile_setup AND NOT s.claimed
    AND s.owner_id = (hasura_session->>'x-hasura-user-id')::uuid
    AND hasura_session->>'x-hasura-role' = 'narval_admin'
    AND EXISTS (SELECT FROM auth.user_roles WHERE user_id = s.owner_id AND role = 'narval_admin')
    AND EXISTS (SELECT FROM auth.users WHERE id = recipient AND email_verified AND NOT disabled AND NOT is_anonymous)
  RETURNING s.*
$$;
