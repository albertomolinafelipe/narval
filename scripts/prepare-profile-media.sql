-- One-off only, after 1780000000006 and before 1780000000007. Run with
-- psql -v ON_ERROR_STOP=1 -f scripts/prepare-profile-media.sql while edits are paused.
-- Keep legacy fields readable until cutover. Retrying preserves staged founder IDs.
BEGIN;
ALTER TABLE public.startups ADD COLUMN IF NOT EXISTS media jsonb,
  ADD COLUMN IF NOT EXISTS prepared_founders jsonb,
  ADD COLUMN IF NOT EXISTS media_source_updated_at timestamptz;
ALTER TABLE public.startups DISABLE TRIGGER before_profile_edit;
DO $$
DECLARE
  s public.startups;
  people jsonb;
  photos jsonb;
  person jsonb;
  founder_id uuid;
  photo uuid;
BEGIN
  FOR s IN SELECT * FROM public.startups WHERE media_source_updated_at IS DISTINCT FROM updated_at LOOP
    people := '[]';
    photos := '{}';
    FOR person IN SELECT value FROM jsonb_array_elements(s.founders) LOOP
      founder_id := coalesce((person->>'id')::uuid, gen_random_uuid());
      people := people || jsonb_build_array((person - 'photo_url') || jsonb_build_object('id', founder_id));
      photo := nullif(regexp_replace(person->>'photo_url', '^nhost://', ''), '')::uuid;
      IF photo IS NOT NULL THEN
        photos := photos || jsonb_build_object(founder_id::text, photo);
      END IF;
    END LOOP;
    UPDATE public.startups SET prepared_founders = people, media_source_updated_at = s.updated_at,
      media = jsonb_build_object(
        'logo', nullif(regexp_replace(s.logo_url, '^nhost://', ''), '')::uuid,
        'banner', nullif(regexp_replace(s.banner_image, '^nhost://', ''), '')::uuid,
        'gallery', coalesce((SELECT jsonb_agg(regexp_replace(v, '^nhost://', '')::uuid ORDER BY n)
          FROM jsonb_array_elements_text(nullif(s.gallery,'')::jsonb) WITH ORDINALITY a(v,n)), '[]'),
        'founders', photos)
    WHERE id = s.id;
  END LOOP;
END $$;
ALTER TABLE public.startups ENABLE TRIGGER before_profile_edit;
COMMIT;
