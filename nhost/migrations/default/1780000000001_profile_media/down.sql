-- Refuse to discard imported profiles or files on rollback.
ALTER TABLE public.startups ALTER COLUMN owner_id SET NOT NULL;
ALTER TABLE public.startups DROP CONSTRAINT claimed_requires_owner;
DROP TABLE public.startup_assets;
DELETE FROM storage.buckets WHERE id = 'profiles'
  AND NOT EXISTS (SELECT 1 FROM storage.files WHERE bucket_id = 'profiles');
