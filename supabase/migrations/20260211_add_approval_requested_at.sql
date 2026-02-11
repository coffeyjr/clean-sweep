alter table public.bookings
add column if not exists approval_requested_at timestamptz;
