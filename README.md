# Rise & Shine Housekeeping Booking App

A complete Vite + React + TypeScript + Tailwind app for a small cleaning company.

## Features
- Public marketing site with request form + custom service planning
- Bookings stored in Supabase Postgres
- Customer "Manage your booking" page via secure token link
- Final service total approval flow (agreement + signature)
- Owner-only dashboard with Supabase Auth login
- Workflow-focused admin UI: stage filters, expandable request rows, and a tabbed request detail view
- RLS enforced: anonymous users can only insert bookings

## Tech Stack
- Vite + React + TypeScript + Tailwind CSS
- Supabase (Postgres + Auth)

## 1) Supabase Setup

### Create the `bookings` table
Run this SQL in the Supabase SQL editor:

```sql
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  full_name text not null,
  email text not null,
  phone text not null,
  address text not null,
  city text,
  state text,
  zip text,
  preferred_contact_method text,
  home_access_method text,
  has_pets boolean,
  pet_count integer,
  pet_dogs integer,
  pet_cats integer,
  pet_other integer,
  pet_other_details text,
  product_sensitivity boolean,
  product_sensitivity_details text,
  square_feet integer,
  service_type text not null,
  bedrooms integer,
  bathrooms numeric(3,1),
  date date not null,
  time_window text not null,
  notes text,
  status text not null default 'new',
  agreement_accepted boolean not null default false,
  signature text,
  signature_image text,
  manage_token text,
  manage_token_expires_at timestamptz,
  is_recurring boolean default false,
  recurrence_pattern text,
  recurrence_series_id uuid,
  recurrence_end_date date,
  estimated_price numeric,
  final_price numeric,
  final_price_approved boolean,
  final_price_approved_at timestamptz,
  approval_requested_at timestamptz,
  onsite_eval_date date,
  onsite_eval_time_window text,
  onsite_eval_required boolean
);

create unique index if not exists bookings_unique_date_time
  on public.bookings (date, time_window)
  where status <> 'cancelled';
```

### Apply incremental migrations
If you're setting up an existing Supabase project, also run the SQL files in `supabase/migrations/` (these add newer columns used by the UI and Edge Functions).

### Verify booking columns used by the UI
Run this check in the Supabase SQL editor to confirm required columns exist:

```sql
select column_name
from information_schema.columns
where table_schema = 'public'
  and table_name = 'bookings'
  and column_name in (
    'product_sensitivity',
    'product_sensitivity_details',
    'onsite_eval_date',
    'onsite_eval_time_window',
    'onsite_eval_required',
    'approval_requested_at',
    'final_price_approved',
    'final_price_approved_at'
  )
order by column_name;
```

Expected: all listed column names are returned. If any are missing, run the SQL files in `supabase/migrations/`.

### Create the `booked_slots` availability table
This table exposes only date + time window so the public booking form can hide unavailable slots.

```sql
create table public.booked_slots (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete cascade,
  date date not null,
  time_window text not null,
  created_at timestamp with time zone default now()
);

create unique index if not exists booked_slots_unique_date_time
  on public.booked_slots (date, time_window);
```

### Keep `booked_slots` in sync with bookings
Run this SQL in the Supabase SQL editor:

```sql
create or replace function public.sync_booked_slots()
returns trigger
language plpgsql
as $$
begin
  if (tg_op = 'INSERT') then
    if (new.status <> 'cancelled') then
      insert into public.booked_slots (booking_id, date, time_window)
      values (new.id, new.date, new.time_window)
      on conflict (date, time_window) do nothing;
    end if;
    return new;
  elsif (tg_op = 'UPDATE') then
    if (old.status <> 'cancelled') then
      delete from public.booked_slots
      where booking_id = old.id;
    end if;
    if (new.status <> 'cancelled') then
      insert into public.booked_slots (booking_id, date, time_window)
      values (new.id, new.date, new.time_window)
      on conflict (date, time_window) do nothing;
    end if;
    return new;
  elsif (tg_op = 'DELETE') then
    delete from public.booked_slots where booking_id = old.id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists bookings_sync_booked_slots on public.bookings;
create trigger bookings_sync_booked_slots
after insert or update or delete on public.bookings
for each row execute function public.sync_booked_slots();
```

### Enable RLS + Policies
Run the policies in `supabase/policies.sql`:

```sql
alter table public.bookings enable row level security;

create policy "Allow anonymous inserts"
  on public.bookings
  for insert
  to anon
  with check (true);

create policy "Allow authenticated select"
  on public.bookings
  for select
  to authenticated
  using (true);

create policy "Allow authenticated update"
  on public.bookings
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Allow authenticated delete"
  on public.bookings
  for delete
  to authenticated
  using (true);

alter table public.booked_slots enable row level security;

create policy "Allow public read availability"
  on public.booked_slots
  for select
  to anon
  using (true);

create policy "Allow authenticated read availability"
  on public.booked_slots
  for select
  to authenticated
  using (true);
```

### Create the owner user
1. In Supabase Auth settings, enable Email/Password.
2. In the Supabase dashboard, go to Authentication → Users.
3. Click “Add user” and create the owner account (email + password).

Only authenticated users can access `/dashboard`.

## 2) Environment Variables
Copy the example file:

```bash
cp .env.example .env
```

Fill in:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Vite is configured to expose `NEXT_PUBLIC_*` env vars.

## 3) Run Locally

```bash
npm install
npm run dev
```

The app will be at `http://localhost:5173`.

## 4) Deploy to Vercel
1. Push this repo to GitHub.
2. Import into Vercel.
3. Set environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy.

## 5) Supabase Edge Functions
This project uses Supabase Edge Functions for customer manage links + approval updates.

Deploy functions (from repo root):

```bash
supabase login
supabase functions deploy manage-booking --no-verify-jwt
supabase functions deploy send-booking-email --no-verify-jwt
```

## Notes
- Public users can only insert bookings due to RLS.
- The public booking flow inserts without a follow-up select (anon role cannot read), so the confirmation screen uses the generated booking ID client-side.
- Owners can create bookings from the dashboard at `/dashboard/new`.
- Dashboard pages only load bookings for authenticated sessions.
- The customer manage page (`/manage?token=...`) is backed by an Edge Function and a secure token stored on the booking (`manage_token`).

### Add square footage to existing projects
If you already created the table, run:

```sql
alter table public.bookings
add column if not exists square_feet integer;
```

### Add city/state/zip fields
If your table already exists, run:

```sql
alter table public.bookings
add column if not exists city text,
add column if not exists state text,
add column if not exists zip text;
```

### Add service total fields
If your table already exists, run:

```sql
alter table public.bookings
add column if not exists estimated_price numeric,
add column if not exists final_price numeric;
```

### Allow half baths (2.5, 1.5, etc.)
If your table already exists with `bathrooms integer`, run:

```sql
alter table public.bookings
alter column bathrooms type numeric(3,1)
using bathrooms::numeric;
```

### Prevent double-booking
To block bookings for the same date + time window, run:

```sql
create unique index if not exists bookings_unique_date_time
  on public.bookings (date, time_window)
  where status <> 'cancelled';
```

## Email Confirmations (Resend + Supabase Edge Functions)

### 1) Create a Resend account
1. Sign up at Resend and verify a sending domain (recommended).
2. Copy your API key.
3. Set your sending address (example: `bookings@riseandshinetn.com`).

### 2) Configure the Edge Function
Environment variables (see `supabase/functions/.env.example`):
- `RESEND_API_KEY`
- `PROJECT_URL`
- `SERVICE_ROLE_KEY`
- `OWNER_EMAIL`
- `FROM_EMAIL`
- `REPLY_TO_EMAIL`
- `CONTACT_EMAIL`
- `SITE_URL`

### 3) Deploy the Edge Function
```bash
supabase functions deploy send-booking-email --no-verify-jwt
supabase functions deploy manage-booking --no-verify-jwt
supabase functions deploy generate-recurring-bookings --no-verify-jwt
supabase secrets set --env-file supabase/functions/.env
```

### 4) Enable manage-your-booking links
Add these columns to `bookings`:

```sql
alter table public.bookings
add column if not exists manage_token uuid default gen_random_uuid(),
add column if not exists manage_token_expires_at timestamptz default (now() + interval '30 days');

create unique index if not exists bookings_manage_token_unique
  on public.bookings (manage_token);

update public.bookings
set manage_token = gen_random_uuid(),
    manage_token_expires_at = now() + interval '30 days'
where manage_token is null;
```

### 5) Add database webhooks for bookings
Run in Supabase SQL editor (replace `<project-ref>`):

```sql
create extension if not exists pg_net;

create or replace function public.notify_booking_insert()
returns trigger
language plpgsql
as $$
begin
  perform net.http_post(
    url := 'https://<project-ref>.supabase.co/functions/v1/send-booking-email',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := jsonb_build_object('event', 'INSERT', 'id', new.id)
  );
  return new;
end;
$$;

create or replace function public.notify_booking_status_update()
returns trigger
language plpgsql
as $$
begin
  perform net.http_post(
    url := 'https://<project-ref>.supabase.co/functions/v1/send-booking-email',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := jsonb_build_object('event', 'UPDATE', 'id', new.id, 'old_status', old.status)
  );
  return new;
end;
$$;

drop trigger if exists bookings_email_insert on public.bookings;
create trigger bookings_email_insert
after insert on public.bookings
for each row execute function public.notify_booking_insert();

drop trigger if exists bookings_email_status_update on public.bookings;
create trigger bookings_email_status_update
after update of status on public.bookings
for each row
when (old.status is distinct from new.status)
execute function public.notify_booking_status_update();
```

### 6) Add recurring fields + automation
Run in Supabase SQL editor:

```sql
alter table public.bookings
add column if not exists is_recurring boolean default false,
add column if not exists recurrence_pattern text,
add column if not exists recurrence_series_id uuid,
add column if not exists recurrence_end_date date;

create index if not exists bookings_recurrence_series_id_idx
  on public.bookings (recurrence_series_id);
```

Schedule the recurring generator (daily recommended). In Supabase Dashboard:
1. Edge Functions → `generate-recurring-bookings`
2. Add a cron schedule, e.g. `0 7 * * *` (daily at 7am).

### 7) Service area map data (CSV-driven)
The service area map uses county boundary CSV files in `public/`:

- `public/47059.csv` (Greene County, TN)
- `public/47179.csv` (Washington County, TN)

Rendering and label placement live in `src/pages/ServiceAreaPage.tsx`.

Useful map tuning constants:

- `MAP_GEOMETRY_ZOOM`
- `WASHINGTON_X_OFFSET`
- `CITY_MARKERS` (`labelDx`, `labelDy`, `labelAnchor`)

If county boundaries or place labels need adjustment, update those files/constants and redeploy.

### 8) FAQ content alignment
Customer-facing workflow messaging is maintained in `src/pages/FaqPage.tsx`.

Keep FAQ answers aligned with current behavior in:

- `src/pages/BookingPage.tsx` (request flow, service wording, scheduling windows)
- `src/pages/ManageBookingPage.tsx` (approval/signature, reschedule lock behavior)
- `src/pages/dashboard/BookingDetailPage.tsx` (owner-side stage flow and onsite rules)

When workflow rules change, update FAQ copy in the same change set.
