DROP TRIGGER before_profile_edit ON public.startups;
DROP FUNCTION public.before_profile_edit();
ALTER TABLE public.startups DROP CONSTRAINT startup_name_length,
  DROP CONSTRAINT startup_stage, DROP CONSTRAINT startup_industry, DROP CONSTRAINT startup_round;
