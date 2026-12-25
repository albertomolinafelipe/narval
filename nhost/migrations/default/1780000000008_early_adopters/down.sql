DROP VIEW public.early_adopter_progress;
DROP VIEW public.early_adopters;
DROP TRIGGER record_first_publication ON public.startups;
DROP FUNCTION public.record_first_publication();
ALTER TABLE public.startups DROP COLUMN first_published_at;
