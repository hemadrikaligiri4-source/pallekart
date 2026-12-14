# Supabase setup

The app runs now on the phone's own storage. The SQL below makes the same data
ready for Supabase. Follow these steps in order.

## 1. Create the project

1. Go to https://supabase.com and sign in.
2. Click **New project**. Pick a name and a strong database password.
3. Wait for the project to finish.

## 2. Run the schema

1. Open **SQL Editor** in the left menu.
2. Click **New query**.
3. Copy all of `supabase/schema.sql` into the editor.
4. Click **Run**. You should see "Success. No rows returned".
5. Open `supabase/queries.sql` and run query 1 to test.

The schema file is safe to run again.

## 3. Get the two keys

1. Open **Project Settings -> API**.
2. Copy **Project URL**.
3. Copy the **anon public** key.

## 4. Set the keys on this computer

Create a file named `.env` in the project folder (copy `.env.example`):

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Keep the `service_role` key off the web app. It can delete all data.

## 5. Tables and app fields

| App | Table | Notes |
| --- | --- | --- |
| `Village` | `villages` | name, mandal, lat, lng |
| `Category` | `categories` | admin managed |
| `Crop` | `crops` | `priceHint` -> `base_price`, `priceUnit` -> `price_unit`, `priceMin`/`priceMax` -> band |
| `User` | `users` | password is not stored; use Supabase Auth |
| `Listing` | `listings` | `qty - reserved_qty` is free stock |
| `PurchaseRequest` | `requests` | `price` is the buyer offer, `asking_price` is the seller price |
| `Order` | `orders` | `total` is fixed; `payment_mode` is CASH or UPI |
| `OrderEvent` | `order_events` | full status history |
| `Review` | `reviews` | stars and comment |
| `AppNotification` | `notifications` | in-app alerts, one row per user |
| FCM device token | `push_tokens` | one row per phone, server sends the push |

## 6. Price rule

The app sets `base_price`. The seller must set a price between `price_min` and
`price_max`. If both are empty, the database uses 60% and 200% of the base.
A trigger (`trg_listing_price`) rejects any other price, even from a direct API
call. The admin can change the band for each crop for the season.

## 7. Order and payment rule

`confirm_request()` creates the order, checks free stock, reserves it, and
fixes the total in one transaction. `complete_order()` marks the order
completed, stores the actual quantity received, and stores the payment as
`CASH` or `UPI` with `payment_status = 'PAID'`.

## 8. Login

Row level security uses `auth.uid()` through `users.auth_user_id`. Until the app
uses Supabase Auth, the anon key can read the catalog but cannot write user,
listing or order rows. The next step is to connect Supabase Auth (phone OTP) and
set `users.auth_user_id` for each user.
