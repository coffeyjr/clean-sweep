-- Enable RLS
alter table public.bookings enable row level security;

-- Anonymous users can insert bookings only
create policy "Allow anonymous inserts"
  on public.bookings
  for insert
  to anon
  with check (true);

-- Authenticated users can read bookings
create policy "Allow authenticated select"
  on public.bookings
  for select
  to authenticated
  using (true);

-- Authenticated users can update bookings
create policy "Allow authenticated update"
  on public.bookings
  for update
  to authenticated
  using (true)
  with check (true);

-- Authenticated users can delete bookings
create policy "Allow authenticated delete"
  on public.bookings
  for delete
  to authenticated
  using (true);

-- Enable RLS for public availability table
alter table public.booked_slots enable row level security;

-- Public can read booked slots (date + time_window only)
create policy "Allow public read availability"
  on public.booked_slots
  for select
  to anon
  using (true);

-- Authenticated users can read availability
create policy "Allow authenticated read availability"
  on public.booked_slots
  for select
  to authenticated
  using (true);
