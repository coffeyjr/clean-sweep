alter table public.bookings
add column if not exists onsite_eval_required boolean;
