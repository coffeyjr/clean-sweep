alter table public.bookings
add column if not exists product_sensitivity boolean,
add column if not exists product_sensitivity_details text;
