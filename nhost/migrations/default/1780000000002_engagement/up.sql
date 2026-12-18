CREATE TABLE public.favorites (
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  startup_id uuid NOT NULL REFERENCES public.startups ON DELETE CASCADE,
  PRIMARY KEY (user_id, startup_id)
);
CREATE TABLE public.boosts (
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  startup_id uuid NOT NULL REFERENCES public.startups ON DELETE CASCADE,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days',
  PRIMARY KEY (user_id, startup_id)
);
CREATE INDEX active_boosts ON public.boosts(startup_id, expires_at);

CREATE FUNCTION public.expire_previous_boost() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM public.boosts WHERE user_id = NEW.user_id
    AND startup_id = NEW.startup_id AND expires_at <= now();
  RETURN NEW;
END $$;
CREATE TRIGGER expire_previous BEFORE INSERT ON public.boosts
  FOR EACH ROW EXECUTE FUNCTION public.expire_previous_boost();

CREATE VIEW public.boost_counts AS
  SELECT b.startup_id, count(*)::int AS total
  FROM public.boosts b JOIN public.startups s ON s.id = b.startup_id
  WHERE b.expires_at > now() AND s.profile_setup GROUP BY b.startup_id;
