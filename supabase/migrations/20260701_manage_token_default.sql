-- manage_token (and manage_token_expires_at) previously had no tracked default — both
-- were only ever populated by defaults set directly on the columns in the dashboard.
-- Capturing them here so the schema is reproducible from migrations alone, and
-- backfilling any rows that somehow ended up without a token.
-- Note: manage_token is actually `uuid` on the live database, not `text` as the
-- 20260220 migration declared — that ADD COLUMN IF NOT EXISTS was a no-op since the
-- column (and its real type) already existed from an untracked dashboard change.
alter table public.bookings
  alter column manage_token set default gen_random_uuid();

alter table public.bookings
  alter column manage_token_expires_at set default (now() + interval '30 days');

update public.bookings
set manage_token = gen_random_uuid()
where manage_token is null;
