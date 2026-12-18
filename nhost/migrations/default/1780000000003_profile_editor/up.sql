ALTER TABLE public.startups
  ADD CONSTRAINT startup_name_length CHECK (length(trim(name)) BETWEEN 2 AND 100) NOT VALID,
  ADD CONSTRAINT startup_stage CHECK (stage IN ('idea','pre-seed','seed','series-a','series-b','growth','profitable')) NOT VALID,
  ADD CONSTRAINT startup_industry CHECK (industry IN ('AI/ML','FinTech','HealthTech','Climate Tech','EdTech','SaaS','Marketplace','Developer Tools','Hardware','Consumer','Deep Tech','Logistics','Legal Tech','HR Tech','Other')) NOT VALID,
  ADD CONSTRAINT startup_round CHECK (current_round IN ('pre-seed','seed','series-a','series-b','bridge')) NOT VALID;

CREATE FUNCTION public.before_profile_edit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  IF NEW.instagram IS DISTINCT FROM OLD.instagram THEN
    NEW.instagram_verified := false;
  END IF;
  IF NEW.website IS DISTINCT FROM OLD.website THEN
    NEW.verified := false;
    NEW.verified_domain := NULL;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER before_profile_edit BEFORE UPDATE ON public.startups
  FOR EACH ROW EXECUTE FUNCTION public.before_profile_edit();
