-- Village Agri Connect - Supabase schema
-- Run this file ONE TIME in the Supabase SQL Editor.
-- It creates every table the app needs, the price-range rule, and the
-- order functions. Safe to run again: tables use IF NOT EXISTS.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------
-- 1. Villages (name, mandal, district, map coordinates)
-- ---------------------------------------------------------------
create table if not exists public.villages (
  id text primary key,
  name_en text not null,
  name_te text not null,
  mandal text not null default '',
  mandal_te text not null default '',
  district text not null default '',
  lat double precision not null,
  lng double precision not null
);

-- ---------------------------------------------------------------
-- 2. Categories (admin managed)
-- ---------------------------------------------------------------
create table if not exists public.categories (
  id text primary key,
  name_en text not null,
  name_te text not null,
  note_en text not null default '',
  note_te text not null default '',
  img text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 3. Crops
--    base_price = the app base price. Sellers must stay inside
--    price_min .. price_max. Empty min/max = 60% and 200% of base.
-- ---------------------------------------------------------------
create table if not exists public.crops (
  id text primary key,
  category_id text not null references public.categories(id) on delete restrict,
  name_en text not null,
  name_te text not null,
  aliases text[] not null default '{}',
  units text[] not null,
  base_price numeric(12, 2) not null check (base_price > 0),
  price_unit text not null,
  price_min numeric(12, 2),
  price_max numeric(12, 2),
  created_at timestamptz not null default now(),
  constraint crop_price_band check (
    price_min is null
    or price_max is null
    or (price_min > 0 and price_max > price_min)
  )
);

-- ---------------------------------------------------------------
-- 4. Users
--    Passwords are NOT stored here. Use Supabase Auth.
--    auth_user_id links this row to auth.users.id when login is on.
-- ---------------------------------------------------------------
create table if not exists public.users (
  id text primary key,
  name text not null,
  phone text not null unique check (phone ~ '^[0-9]{10}$'),
  village_id text references public.villages(id),
  roles text[] not null default '{BUYER}',
  active_role text not null default 'BUYER' check (active_role in ('BUYER', 'SELLER', 'ADMIN')),
  phone_verified boolean not null default false,
  seller_status text not null default 'NONE' check (seller_status in ('NONE', 'PENDING', 'VERIFIED', 'REJECTED')),
  rating numeric(3, 1) not null default 0,
  deals int not null default 0,
  auth_user_id uuid unique,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 5. Listings (seller stock)
-- ---------------------------------------------------------------
create table if not exists public.listings (
  id text primary key default gen_random_uuid()::text,
  seller_id text not null references public.users(id),
  crop_id text not null references public.crops(id),
  qty numeric(12, 2) not null check (qty >= 0),
  reserved_qty numeric(12, 2) not null default 0 check (reserved_qty >= 0),
  unit text not null,
  unit_spec_kg numeric(10, 2) check (unit_spec_kg is null or unit_spec_kg > 0),
  price numeric(12, 2) not null check (price > 0),
  negotiable boolean not null default true,
  photos text[] not null default '{}',
  village_id text not null references public.villages(id),
  landmark text not null default '',
  harvest_date date,
  stock_confirmed_at timestamptz not null default now(),
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'PAUSED', 'SOLD_OUT')),
  delivery_enabled boolean not null default false,
  delivery_max_km numeric(6, 1) not null default 0,
  delivery_fee numeric(12, 2) not null default 0,
  delivery_villages text[] not null default '{}',
  loading text not null default 'INCLUDED' check (loading in ('INCLUDED', 'PAID')),
  created_at timestamptz not null default now(),
  constraint listing_free_qty check (reserved_qty <= qty)
);

-- The seller price must be inside the crop band. This check works even if
-- someone calls the API directly, not only in the app.
create or replace function public.check_listing_price()
returns trigger
language plpgsql
as $$
declare
  c public.crops;
  lo numeric;
  hi numeric;
begin
  select * into c from public.crops where id = new.crop_id;
  if not found then
    raise exception 'Crop % does not exist', new.crop_id;
  end if;
  if new.unit = c.price_unit then
    lo := coalesce(c.price_min, c.base_price * 0.6);
    hi := coalesce(c.price_max, c.base_price * 2);
    if new.price < lo or new.price > hi then
      raise exception 'Price % is outside the allowed range % - % for crop %', new.price, lo, hi, new.crop_id;
    end if;
  end if;
  return new;
end
$$;

drop trigger if exists trg_listing_price on public.listings;
create trigger trg_listing_price
  before insert or update of price, unit on public.listings
  for each row execute function public.check_listing_price();

-- ---------------------------------------------------------------
-- 6. Requests (buyer offer, seller accept or counter-offer)
--    price = the price the buyer asks.
--    asking_price = the seller price at request time.
-- ---------------------------------------------------------------
create table if not exists public.requests (
  id text primary key default gen_random_uuid()::text,
  ref text not null unique,
  buyer_id text not null references public.users(id),
  seller_id text not null references public.users(id),
  listing_id text not null references public.listings(id),
  crop_id text not null references public.crops(id),
  qty numeric(12, 2) not null check (qty > 0),
  unit text not null,
  price numeric(12, 2) not null check (price > 0),
  asking_price numeric(12, 2) not null check (asking_price > 0),
  mode text not null check (mode in ('PICKUP', 'SELLER_DELIVERY')),
  delivery_fee numeric(12, 2) not null default 0,
  village_id text not null references public.villages(id),
  address text not null default '',
  needed_date date,
  note text,
  status text not null default 'REQUESTED' check (
    status in ('REQUESTED', 'COUNTER_OFFERED', 'SELLER_ACCEPTED', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'EXPIRED')
  ),
  offer jsonb,
  reject_reason text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 7. Orders. Total is fixed when the order is created.
--    Payment is cash or UPI after delivery.
-- ---------------------------------------------------------------
create table if not exists public.orders (
  id text primary key default gen_random_uuid()::text,
  ref text not null unique,
  request_id text not null unique references public.requests(id),
  buyer_id text not null references public.users(id),
  seller_id text not null references public.users(id),
  listing_id text not null references public.listings(id),
  crop_id text not null references public.crops(id),
  qty numeric(12, 2) not null check (qty > 0),
  unit text not null,
  unit_spec_kg numeric(10, 2),
  price numeric(12, 2) not null check (price > 0),
  mode text not null check (mode in ('PICKUP', 'SELLER_DELIVERY')),
  delivery_fee numeric(12, 2) not null default 0,
  total numeric(12, 2) not null check (total > 0),
  village_id text not null references public.villages(id),
  address text not null default '',
  -- Buyer reads this 6-digit code to the seller on the phone.
  confirm_code text not null check (confirm_code ~ '^[0-9]{6}$'),
  -- Buyer gives this 4-digit code after delivery. The seller closes the order.
  delivery_code text not null check (delivery_code ~ '^[0-9]{4}$'),
  seller_confirmed_at timestamptz,
  phone_unlocked_at timestamptz,
  status text not null default 'AWAITING_SELLER' check (
    status in ('AWAITING_SELLER', 'CONFIRMED', 'HANDOVER_PENDING', 'COMPLETED', 'DISPUTED')
  ),
  actual_qty numeric(12, 2),
  payment_mode text check (payment_mode in ('CASH', 'UPI')),
  payment_status text not null default 'PENDING' check (payment_status in ('PENDING', 'PAID')),
  ticket_id text,
  ticket_note text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.order_events (
  id bigint generated always as identity primary key,
  order_id text not null references public.orders(id) on delete cascade,
  status text not null,
  by_role text not null default 'SYSTEM' check (by_role in ('BUYER', 'SELLER', 'ADMIN', 'SYSTEM')),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id text primary key default gen_random_uuid()::text,
  order_id text not null unique references public.orders(id),
  buyer_id text not null references public.users(id),
  seller_id text not null references public.users(id),
  stars int not null check (stars between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id text primary key default gen_random_uuid()::text,
  user_id text not null references public.users(id) on delete cascade,
  title_en text not null,
  title_te text not null default '',
  body_en text not null default '',
  body_te text not null default '',
  link text not null default '/',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_created
  on public.notifications (user_id, created_at desc);

-- One row per device. An Edge Function reads this to send the FCM message.
create table if not exists public.push_tokens (
  token text primary key,
  user_id text not null references public.users(id) on delete cascade,
  platform text not null default 'web',
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 8. Helpers and views
-- ---------------------------------------------------------------
create or replace function public.haversine_km(
  lat1 double precision,
  lng1 double precision,
  lat2 double precision,
  lng2 double precision
)
returns double precision
language sql
immutable
as $$
  select 2 * 6371 * asin(sqrt(
    sin(radians(lat2 - lat1) / 2) ^ 2
    + cos(radians(lat1)) * cos(radians(lat2)) * sin(radians(lng2 - lng1) / 2) ^ 2
  ));
$$;

create or replace view public.listing_stock as
select
  l.id,
  l.seller_id,
  l.crop_id,
  l.qty,
  l.reserved_qty,
  (l.qty - l.reserved_qty) as free_qty,
  l.unit,
  l.unit_spec_kg,
  l.price,
  l.negotiable,
  l.photos,
  l.village_id,
  v.name_en as village_name_en,
  v.name_te as village_name_te,
  v.lat,
  v.lng,
  l.landmark,
  l.stock_confirmed_at,
  l.status,
  l.delivery_enabled,
  l.delivery_max_km,
  l.delivery_fee,
  c.name_en as crop_name_en,
  c.name_te as crop_name_te,
  u.name as seller_name,
  u.rating as seller_rating,
  u.deals as seller_deals
from public.listings l
join public.crops c on c.id = l.crop_id
join public.villages v on v.id = l.village_id
join public.users u on u.id = l.seller_id;

-- ---------------------------------------------------------------
-- 9. Order functions
-- ---------------------------------------------------------------

-- Buyer confirms the agreed terms. The order and stock reservation are
-- created together, so two buyers cannot reserve the same stock.
create or replace function public.confirm_request(p_request_id text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.requests;
  l public.listings;
  v_order_id text;
begin
  select * into r from public.requests where id = p_request_id for update;
  if not found then
    raise exception 'Request not found';
  end if;
  if r.status <> 'SELLER_ACCEPTED' then
    raise exception 'Seller has not accepted yet';
  end if;

  select * into l from public.listings where id = r.listing_id for update;
  if (l.qty - l.reserved_qty) < r.qty then
    raise exception 'Stock was taken by another buyer';
  end if;

  v_order_id := gen_random_uuid()::text;

  insert into public.orders (
    id, ref, request_id, buyer_id, seller_id, listing_id, crop_id,
    qty, unit, unit_spec_kg, price, mode, delivery_fee, total,
    village_id, address, confirm_code, delivery_code, status, payment_status
  ) values (
    v_order_id, r.ref, r.id, r.buyer_id, r.seller_id, r.listing_id, r.crop_id,
    r.qty, r.unit, l.unit_spec_kg, r.price, r.mode, r.delivery_fee,
    r.price * r.qty + r.delivery_fee, r.village_id, r.address,
    lpad(((100000 + floor(random() * 900000))::int)::text, 6, '0'),
    lpad(((1000 + floor(random() * 9000))::int)::text, 4, '0'),
    'AWAITING_SELLER', 'PENDING'
  );

  update public.requests set status = 'CONFIRMED' where id = r.id;
  update public.listings set reserved_qty = reserved_qty + r.qty where id = r.listing_id;
  insert into public.order_events (order_id, status, by_role)
  values (v_order_id, 'AWAITING_SELLER', 'SYSTEM');

  return v_order_id;
end
$$;

-- Buyer marks the goods received and paid by cash or UPI.
-- The seller must verify the delivery code first (status HANDOVER_PENDING).
create or replace function public.complete_order(
  p_order_id text,
  p_actual_qty numeric,
  p_payment_mode text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.orders;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found';
  end if;
  if o.status <> 'HANDOVER_PENDING' then
    raise exception 'Delivery code is not verified yet';
  end if;
  if p_actual_qty is null or p_actual_qty <= 0 then
    raise exception 'Enter the quantity you received';
  end if;
  if p_payment_mode not in ('CASH', 'UPI') then
    raise exception 'Payment must be CASH or UPI';
  end if;

  update public.orders
  set status = 'COMPLETED',
      actual_qty = p_actual_qty,
      payment_mode = p_payment_mode,
      payment_status = 'PAID',
      completed_at = now()
  where id = p_order_id;

  update public.listings l
  set qty = greatest(0, l.qty - p_actual_qty),
      reserved_qty = greatest(0, l.reserved_qty - o.qty),
      status = case when l.qty - p_actual_qty <= 0 then 'SOLD_OUT' else l.status end
  where l.id = o.listing_id;

  insert into public.order_events (order_id, status, by_role)
  values (p_order_id, 'COMPLETED', 'BUYER');
end
$$;

-- ---------------------------------------------------------------
-- 10. Small seed: villages
-- ---------------------------------------------------------------
insert into public.villages (id, name_en, name_te, mandal, mandal_te, district, lat, lng)
values
  ('v_rudrapur', 'Rudrapur', 'రుద్రపురం', 'Pedakurapadu', 'పెడకురపాడు', 'Guntur', 16.4755, 80.3562),
  ('v_nandi', 'Nandi', 'నంది', 'Pedakurapadu', 'పెడకురపాడు', 'Guntur', 16.4432, 80.3988),
  ('v_kolluru', 'Kolluru', 'కొల్లూరు', 'Sattenapalli', 'సత్తెనపల్లి', 'Guntur', 16.4010, 80.3120),
  ('v_pedakurapadu', 'Pedakurapadu', 'పెడకురపాడు', 'Pedakurapadu', 'పెడకురపాడు', 'Guntur', 16.4830, 80.3480),
  ('v_mangalagiri', 'Mangalagiri', 'మంగళగిరి', 'Mangalagiri', 'మంగళగిరి', 'Guntur', 16.4300, 80.5550),
  ('v_tenali', 'Tenali', 'తెనాలి', 'Tenali', 'తెనాలి', 'Guntur', 16.2390, 80.6450)
on conflict (id) do nothing;

-- ---------------------------------------------------------------
-- 11. Row level security
--     Catalog is public. Personal rows are visible only to the two
--     sides of the deal. Writes need a logged-in Supabase user.
-- ---------------------------------------------------------------
alter table public.villages enable row level security;
alter table public.categories enable row level security;
alter table public.crops enable row level security;
alter table public.users enable row level security;
alter table public.listings enable row level security;
alter table public.requests enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.push_tokens enable row level security;

drop policy if exists "catalog villages" on public.villages;
create policy "catalog villages" on public.villages for select using (true);

drop policy if exists "catalog categories" on public.categories;
create policy "catalog categories" on public.categories for select using (true);

drop policy if exists "catalog crops" on public.crops;
create policy "catalog crops" on public.crops for select using (true);

drop policy if exists "own profile" on public.users;
create policy "own profile" on public.users for select using (auth_user_id = auth.uid());

drop policy if exists "update own profile" on public.users;
create policy "update own profile" on public.users for update
  using (auth_user_id = auth.uid()) with check (auth_user_id = auth.uid());

drop policy if exists "public active listings" on public.listings;
create policy "public active listings" on public.listings for select using (
  status = 'ACTIVE'
  or seller_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "seller writes own listings" on public.listings;
create policy "seller writes own listings" on public.listings for insert with check (
  seller_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "seller updates own listings" on public.listings;
create policy "seller updates own listings" on public.listings for update using (
  seller_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "deal sides read requests" on public.requests;
create policy "deal sides read requests" on public.requests for select using (
  buyer_id in (select id from public.users where auth_user_id = auth.uid())
  or seller_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "buyer creates request" on public.requests;
create policy "buyer creates request" on public.requests for insert with check (
  buyer_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "deal sides update request" on public.requests;
create policy "deal sides update request" on public.requests for update using (
  buyer_id in (select id from public.users where auth_user_id = auth.uid())
  or seller_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "deal sides read orders" on public.orders;
create policy "deal sides read orders" on public.orders for select using (
  buyer_id in (select id from public.users where auth_user_id = auth.uid())
  or seller_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "deal sides read events" on public.order_events;
create policy "deal sides read events" on public.order_events for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_events.order_id
      and (
        o.buyer_id in (select id from public.users where auth_user_id = auth.uid())
        or o.seller_id in (select id from public.users where auth_user_id = auth.uid())
      )
  )
);

drop policy if exists "reviews are public" on public.reviews;
create policy "reviews are public" on public.reviews for select using (true);

drop policy if exists "buyer writes review" on public.reviews;
create policy "buyer writes review" on public.reviews for insert with check (
  buyer_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "own alerts" on public.notifications;
create policy "own alerts" on public.notifications for select using (
  user_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "mark own alert read" on public.notifications;
create policy "mark own alert read" on public.notifications for update using (
  user_id in (select id from public.users where auth_user_id = auth.uid())
);

drop policy if exists "own push tokens" on public.push_tokens;
create policy "own push tokens" on public.push_tokens for all using (
  user_id in (select id from public.users where auth_user_id = auth.uid())
) with check (
  user_id in (select id from public.users where auth_user_id = auth.uid())
);

-- Server code (service role) writes alerts for the other side of a deal.
-- Clients never insert alerts, so no insert policy is given to them.
