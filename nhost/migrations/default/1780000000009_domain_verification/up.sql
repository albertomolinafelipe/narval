-- Proof of access to a company mailbox, not DNS ownership. Accept only a
-- bare hostname or HTTP(S) website. Strip www, never an arbitrary subdomain.
CREATE FUNCTION public.company_domain(website text) RETURNS text
LANGUAGE plpgsql IMMUTABLE STRICT AS $$
DECLARE
  host text := substring(lower(btrim(website) COLLATE "C") FROM
    '^(?:https?://)?([^/?#]+)(?:[/?#].*)?$');
BEGIN
  host := regexp_replace(host, '^www[.]', '');
  IF length(host) > 253 OR host COLLATE "C" !~
    '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z]{2,63}$' THEN RETURN NULL; END IF;
  -- Common shared inbox providers cannot establish company affiliation.
  IF host IN (
    'gmail.com','googlemail.com','yahoo.com','yahoo.co.uk','yahoo.es','yahoo.fr','yahoo.de',
    'hotmail.com','hotmail.co.uk','hotmail.es','hotmail.fr','outlook.com','outlook.es',
    'outlook.fr','outlook.de','live.com','live.co.uk','live.es','msn.com','icloud.com',
    'me.com','mac.com','privaterelay.appleid.com','protonmail.com','proton.me','pm.me',
    'aol.com','mail.com','email.com','zoho.com','yandex.com','yandex.ru','gmx.com',
    'gmx.de','tutanota.com','tuta.com','fastmail.com','hey.com','inbox.com','qq.com',
    '163.com','126.com','mail.ru','mailbox.org','ymail.com','rocketmail.com','duck.com',
    'yopmail.com','mailinator.com','hushmail.com'
  ) THEN
    RETURN NULL;
  END IF;
  RETURN host;
END $$;

-- Hasura injects the session. The submitted website is only an optimistic
-- concurrency check; neither the domain nor the email comes from the client.
CREATE FUNCTION public.verify_startup_domain(startup uuid, expected_website text, hasura_session json)
RETURNS SETOF public.startups LANGUAGE sql VOLATILE AS $$
  UPDATE public.startups s SET verified = true, verified_domain = public.company_domain(s.website)
  FROM auth.users u
  WHERE s.id = startup AND s.claimed AND s.owner_id = u.id
    AND u.id = (hasura_session->>'x-hasura-user-id')::uuid
    AND hasura_session->>'x-hasura-role' = 'user'
    AND u.email_verified AND NOT u.disabled AND NOT u.is_anonymous
    AND s.website = expected_website
    AND lower(substring(u.email::text FROM '^[^@]+@([^@]+)$') COLLATE "C") = public.company_domain(s.website)
  RETURNING s.*
$$;
