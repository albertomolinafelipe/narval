DROP TRIGGER sync_profile_assets ON public.startups;
DROP FUNCTION public.sync_profile_assets();
UPDATE storage.buckets SET max_upload_file_size = 50000000 WHERE id = 'profiles';
