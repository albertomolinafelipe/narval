-- Only the active view is tracked. Keep codes out of startups and public reads.
CREATE TABLE public.instagram_requests (
  startup_id uuid PRIMARY KEY REFERENCES public.startups(id) ON DELETE CASCADE,
  request_id uuid NOT NULL DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL DEFAULT (clock_timestamp() + interval '24 hours')
);
CREATE VIEW public.pending_instagram_requests AS
  SELECT r.startup_id, r.request_id, r.code, r.expires_at, s.owner_id, s.instagram
  FROM public.instagram_requests r JOIN public.startups s ON s.id = r.startup_id
  WHERE r.expires_at > now() AND s.claimed AND s.profile_setup AND NOT s.instagram_verified;

-- Changing away and back must never restore a previous challenge.
CREATE FUNCTION public.clear_instagram_request() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM public.instagram_requests WHERE startup_id = NEW.id;
  RETURN NEW;
END $$;
CREATE TRIGGER clear_instagram_request AFTER UPDATE ON public.startups
  FOR EACH ROW WHEN (OLD.instagram IS DISTINCT FROM NEW.instagram
    OR OLD.owner_id IS DISTINCT FROM NEW.owner_id OR OLD.claimed <> NEW.claimed
    OR OLD.profile_setup <> NEW.profile_setup OR OLD.instagram_verified <> NEW.instagram_verified)
  EXECUTE FUNCTION public.clear_instagram_request();

CREATE FUNCTION public.request_instagram_verification(startup uuid, expected_instagram text, hasura_session json)
RETURNS SETOF public.pending_instagram_requests LANGUAGE plpgsql VOLATILE AS $$
DECLARE
  candidate text;
BEGIN
  PERFORM FROM public.startups s WHERE s.id = startup AND s.claimed AND s.profile_setup
    AND NOT s.instagram_verified AND s.instagram = expected_instagram
    AND s.instagram ~* '^https://(www[.])?instagram[.]com/[a-z0-9._]{1,30}/?$'
    AND hasura_session->>'x-hasura-role' = 'user'
    AND s.owner_id = (hasura_session->>'x-hasura-user-id')::uuid FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;

  -- A retry reuses the pending code without extending its lifetime. Serialize
  -- on the startup above; a collision with another startup gets a fresh code.
  IF NOT EXISTS (SELECT FROM public.pending_instagram_requests WHERE startup_id = startup) THEN
    DELETE FROM public.instagram_requests WHERE expires_at <= now();
    FOR attempt IN 1..8 LOOP
      candidate := 'NRV-' || lpad(((('x' || encode(public.gen_random_bytes(3), 'hex'))::bit(24)::int % 1000000)::text), 6, '0');
      INSERT INTO public.instagram_requests(startup_id, code) VALUES (startup, candidate)
        ON CONFLICT (code) DO NOTHING;
      EXIT WHEN FOUND;
    END LOOP;
  END IF;
  RETURN QUERY SELECT * FROM public.pending_instagram_requests WHERE startup_id = startup;
END $$;

-- Require a current request for claimed accounts, keep manual checks for
-- unclaimed listings and allow admins to revoke either kind of badge.
CREATE FUNCTION public.review_instagram(startup uuid, expected_instagram text, grant_badge boolean,
  hasura_session json, pending_id uuid DEFAULT NULL)
RETURNS SETOF public.startups LANGUAGE plpgsql VOLATILE AS $$
DECLARE
  is_claimed boolean;
BEGIN
  IF hasura_session->>'x-hasura-role' IS DISTINCT FROM 'narval_admin' OR NOT EXISTS (
    SELECT FROM auth.user_roles WHERE role = 'narval_admin'
      AND user_id = (hasura_session->>'x-hasura-user-id')::uuid
  ) THEN RETURN; END IF;
  SELECT claimed INTO is_claimed FROM public.startups
    WHERE id = startup AND profile_setup AND instagram = expected_instagram
      AND instagram_verified <> grant_badge FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  IF grant_badge AND is_claimed THEN
    IF NOT EXISTS (SELECT FROM public.instagram_requests WHERE startup_id = startup
      AND request_id = pending_id AND expires_at > clock_timestamp()) THEN RETURN; END IF;
  ELSIF pending_id IS NOT NULL OR (grant_badge AND expected_instagram !~* '^https://(www[.])?instagram[.]com/[a-z0-9._]{1,30}/?$') THEN
    RETURN;
  END IF;
  RETURN QUERY UPDATE public.startups SET instagram_verified = grant_badge WHERE id = startup RETURNING *;
END $$;
