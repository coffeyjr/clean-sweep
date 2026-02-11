alter table public.bookings
  add column if not exists has_pets boolean,
  add column if not exists pet_count integer,
  add column if not exists pet_dogs integer,
  add column if not exists pet_cats integer,
  add column if not exists pet_other integer,
  add column if not exists pet_other_details text,
  add column if not exists final_price_approved boolean,
  add column if not exists final_price_approved_at timestamptz,
  add column if not exists onsite_eval_date date;
