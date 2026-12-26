DROP FUNCTION public.review_instagram(uuid, text, boolean, json, uuid);
DROP FUNCTION public.request_instagram_verification(uuid, text, json);
DROP TRIGGER clear_instagram_request ON public.startups;
DROP FUNCTION public.clear_instagram_request();
DROP VIEW public.pending_instagram_requests;
DROP TABLE public.instagram_requests;
