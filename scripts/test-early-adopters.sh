#!/usr/bin/env bash
# Run from the repo root against the local Nhost container only. Exercise the
# real migration against a disposable database, never the local directory.
set -euo pipefail
pg=(docker exec -i narval-postgres-1)
db="early_adopter_test_$$"
"${pg[@]}" createdb -U postgres "$db"
trap '"${pg[@]}" dropdb -U postgres "$db"' EXIT
sql() { "${pg[@]}" psql -X -q -v ON_ERROR_STOP=1 -U postgres -d "$db" "$@"; }
migration=nhost/migrations/default/1780000000008_early_adopters
sql <<'SQL'
CREATE TABLE public.startups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text UNIQUE,
  profile_setup boolean DEFAULT false, created_at timestamptz DEFAULT now()
);
CREATE FUNCTION public.before_profile_edit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Backfill should not fire edit triggers'; END $$;
CREATE TRIGGER before_profile_edit BEFORE UPDATE ON public.startups
  FOR EACH ROW EXECUTE FUNCTION public.before_profile_edit();
INSERT INTO public.startups(name, created_at) VALUES ('old draft', '2000-01-01');
INSERT INTO public.startups(name, profile_setup, created_at)
  SELECT 'import ' || i, true, '2020-01-01' FROM generate_series(1,48) i;
SQL
sql -1 < "$migration/up.sql"
sql <<'SQL'
DO $$ BEGIN
  ASSERT (SELECT count(DISTINCT first_published_at) = 1 FROM startups WHERE profile_setup);
  ASSERT (SELECT first_published_at IS NULL FROM startups WHERE name = 'old draft');
  ASSERT (SELECT issued = 48 FROM early_adopter_progress);
  ASSERT NOT EXISTS (SELECT FROM (SELECT id, row_number() OVER (ORDER BY id) AS expected
    FROM startups WHERE profile_setup) s LEFT JOIN early_adopters a ON a.startup_id = s.id
    WHERE a.position IS DISTINCT FROM s.expected);
END $$;
BEGIN;
INSERT INTO startups(name,profile_setup) VALUES ('aborted',true);
ROLLBACK;
CREATE OR REPLACE FUNCTION public.before_profile_edit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RETURN NEW; END $$;
UPDATE startups SET profile_setup = true WHERE name = 'old draft';
CREATE TEMP TABLE original AS SELECT first_published_at FROM startups WHERE name='old draft';
UPDATE startups SET profile_setup = false, first_published_at = NULL WHERE name = 'old draft';
DO $$ BEGIN
  ASSERT (SELECT position = 49 FROM early_adopters JOIN startups ON startup_id = id WHERE name='old draft');
END $$;
UPDATE startups SET profile_setup = true WHERE name = 'old draft';
DO $$ BEGIN
  ASSERT (SELECT first_published_at = (SELECT first_published_at FROM original) FROM startups WHERE name='old draft');
END $$;
INSERT INTO startups(name,profile_setup) VALUES ('number 50',true);
INSERT INTO startups(name,profile_setup) VALUES ('number 51',true);
DO $$ BEGIN
  ASSERT (SELECT issued = 50 FROM early_adopter_progress);
  ASSERT NOT EXISTS (SELECT FROM early_adopters JOIN startups ON startup_id=id WHERE name='number 51');
END $$;
DELETE FROM startups WHERE name = 'old draft';
DO $$ BEGIN
  ASSERT (SELECT position = 50 FROM early_adopters JOIN startups ON startup_id=id WHERE name='number 51');
END $$;
DELETE FROM startups WHERE name = 'number 50';
DO $$ BEGIN ASSERT (SELECT issued = 49 FROM early_adopter_progress); END $$;
SQL
sql -1 < "$migration/down.sql"
sql -1 < "$migration/up.sql"
sql -c 'DO $$ BEGIN ASSERT (SELECT issued = 49 FROM early_adopter_progress); END $$;'
echo 'Backfill, publication, republication, promotion after deletion and rollback passed.'
