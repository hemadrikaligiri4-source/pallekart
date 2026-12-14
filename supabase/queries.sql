-- Village Agri Connect - ready-to-run queries
-- Open the Supabase SQL Editor, change the example values, and press Run.
-- Every query uses the tables from schema.sql.

-- ---------------------------------------------------------------
-- 1. Map search: who has a crop near a village, with km and stock
--    Change 'gaddi' and 'v_rudrapur'.
-- ---------------------------------------------------------------
select
  s.id,
  s.crop_name_te,
  s.seller_name,
  s.village_name_te,
  s.free_qty,
  s.unit,
  s.price,
  round(public.haversine_km(me.lat, me.lng, s.lat, s.lng)::numeric, 1) as km
from public.listing_stock s
cross join (select lat, lng from public.villages where id = 'v_rudrapur') me
where s.crop_id = 'gaddi'
  and s.status = 'ACTIVE'
  and s.free_qty > 0
  and public.haversine_km(me.lat, me.lng, s.lat, s.lng) <= 10
order by km;

-- ---------------------------------------------------------------
-- 2. Only the villages that have this crop (map dots)
--    Change 'gaddi'.
-- ---------------------------------------------------------------
select
  v.id,
  v.name_en,
  v.name_te,
  v.lat,
  v.lng,
  count(s.id) as lots,
  coalesce(sum(s.free_qty), 0) as total_free
from public.villages v
left join public.listing_stock s
  on s.village_id = v.id
 and s.crop_id = 'gaddi'
 and s.status = 'ACTIVE'
 and s.free_qty > 0
group by v.id, v.name_en, v.name_te, v.lat, v.lng
having count(s.id) > 0
order by total_free desc;

-- ---------------------------------------------------------------
-- 3. Admin adds a crop with a seller price range
--    base 350 per crate, sellers may set 250 to 700.
-- ---------------------------------------------------------------
insert into public.crops
  (id, category_id, name_en, name_te, aliases, units, base_price, price_unit, price_min, price_max)
values
  ('tomato', 'vegetables', 'Tomato', 'టమాటా', '{tomato}', '{kg,crate,bag}', 350, 'crate', 250, 700)
on conflict (id) do update set
  base_price = excluded.base_price,
  price_min = excluded.price_min,
  price_max = excluded.price_max;

-- ---------------------------------------------------------------
-- 4. Seller adds stock. Price must be inside the band above,
--    or the trigger stops the insert.
-- ---------------------------------------------------------------
insert into public.listings
  (id, seller_id, crop_id, qty, unit, unit_spec_kg, price, negotiable,
   photos, village_id, landmark, harvest_date, delivery_enabled,
   delivery_max_km, delivery_fee, loading)
values
  ('l_demo_tomato', 'u_lakshmi', 'tomato', 30, 'crate', 20, 380, true,
   '{}', 'v_nandi', 'Near the water tank', current_date - 1, true,
   9, 0, 'INCLUDED');

-- ---------------------------------------------------------------
-- 5. Buyer sends a request with a lower price offer
--    asking 380, buyer offers 340 per crate.
-- ---------------------------------------------------------------
insert into public.requests
  (ref, buyer_id, seller_id, listing_id, crop_id, qty, unit, price,
   asking_price, mode, delivery_fee, village_id, address, needed_date,
   status, expires_at)
values
  ('VAC-26-000001', 'u_suresh', 'u_lakshmi', 'l_demo_tomato', 'tomato',
   4, 'crate', 340, 380, 'SELLER_DELIVERY', 0, 'v_rudrapur',
   'Rudrapur main road', current_date, 'REQUESTED', now() + interval '4 hours')
returning id, ref, price, status;

-- ---------------------------------------------------------------
-- 6. Seller accepts the buyer price
-- ---------------------------------------------------------------
update public.requests
set status = 'SELLER_ACCEPTED'
where ref = 'VAC-26-000001'
returning id, ref, price, status;

-- 6b. Or the seller sends a counter-offer at 360 per crate
-- update public.requests
-- set status = 'COUNTER_OFFERED',
--     offer = '{"price": 360, "qty": 4, "deliveryFee": 0, "mode": "SELLER_DELIVERY", "note": "Fresh today"}'
-- where ref = 'VAC-26-000001';

-- 6c. Buyer accepts the counter-offer
-- update public.requests
-- set status = 'SELLER_ACCEPTED', price = (offer->>'price')::numeric
-- where ref = 'VAC-26-000001';

-- ---------------------------------------------------------------
-- 7. Buyer confirms. Order is created, stock is reserved, and the
--    total is fixed. Use the id returned by query 5.
-- ---------------------------------------------------------------
select public.confirm_request('replace-with-request-id') as order_id;

-- ---------------------------------------------------------------
-- 8. Seller marks handover done (app flow)
-- ---------------------------------------------------------------
update public.orders
set status = 'HANDOVER_PENDING'
where ref = 'VAC-26-000001'
returning id, ref, status;

-- ---------------------------------------------------------------
-- 9. Buyer receives goods and pays by cash or UPI
-- ---------------------------------------------------------------
select public.complete_order('replace-with-order-id', 4, 'UPI');

-- ---------------------------------------------------------------
-- 10. Orders with final amount and payment state
-- ---------------------------------------------------------------
select
  o.ref,
  c.name_te as crop,
  o.qty,
  o.unit,
  o.price as agreed_price,
  o.total,
  o.payment_mode,
  o.payment_status,
  o.status,
  o.created_at
from public.orders o
join public.crops c on c.id = o.crop_id
order by o.created_at desc;

-- ---------------------------------------------------------------
-- 11. Seller dashboard: free stock in each lot
-- ---------------------------------------------------------------
select id, crop_id, qty, reserved_qty, (qty - reserved_qty) as free_qty, unit, price, status
from public.listings
where seller_id = 'u_ramu'
order by created_at desc;

-- ---------------------------------------------------------------
-- 12. Order code check (seller confirms with the buyer's code)
-- ---------------------------------------------------------------
select ref, confirm_code, delivery_code, status, phone_unlocked_at
from public.orders
where ref = 'VAC-26-000001';

-- ---------------------------------------------------------------
-- 13. Alerts for one user
-- ---------------------------------------------------------------
select title_en, title_te, body_en, link, created_at
from public.notifications
where user_id = 'u_ramu'
order by created_at desc
limit 20;

-- ---------------------------------------------------------------
-- 14. Save an FCM device token
-- ---------------------------------------------------------------
insert into public.push_tokens (token, user_id, platform)
values ('PASTE_FCM_TOKEN_HERE', 'u_ramu', 'web')
on conflict (token) do update set last_seen_at = now();
