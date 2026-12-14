# Alerts and push messages

The app sends an alert when these happen:

| Event | Who gets it |
| --- | --- |
| Buyer sends a request | Seller |
| Seller sends a counter-offer | Buyer |
| Seller accepts the price | Buyer |
| Buyer confirms the order | Seller |
| Seller checks the location (phone unlock) | Buyer |
| Seller confirms the order with the code | Buyer |
| Seller enters the delivery code | Buyer |
| Buyer completes and pays | Seller |

Alerts work in two layers:

1. **In-app alerts (works now).** The Alerts tab shows every message for the
   logged-in user. The bottom bar shows an unread count.
2. **FCM push (needs your Firebase project).** This reaches a closed phone.
   The app is ready. You must add your keys and deploy the sender function.

## What already exists in this repo

- `src/lib/push.ts` asks for permission and gets the FCM token.
- `public/firebase-messaging-sw.js` shows messages when the app is closed.
- `supabase/functions/send-push/index.ts` sends the FCM message with FCM v1.
- `notifications` and `push_tokens` tables in `supabase/schema.sql`.
- `src/pages/Alerts.tsx` is the alert list and the "Allow alerts" button.

## Steps for you (about 15 minutes)

1. Open <https://console.firebase.google.com> and create a project.
2. Add a **Web app** to the project. Copy the config values.
3. Open **Project settings > Cloud Messaging > Web Push certificates** and
   create a key pair. Copy the key (this is the VAPID key).
4. Put the values in `.env`:

   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-app
   VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   VITE_FIREBASE_VAPID_KEY=...
   ```

5. Run `npm run build` again, then open the app. Go to **Alerts > Allow alerts**.
   The token is saved to the user record.
6. Create a **service account** key in Firebase (Project settings > Service
   accounts > Generate new private key).
7. Deploy the sender function:

   ```bash
   supabase functions deploy send-push --no-verify-jwt
   supabase secrets set FCM_SERVICE_ACCOUNT="$(cat service-account.json)"
   ```

8. Connect the table to the function. In the Supabase dashboard open
   **Database > Webhooks > Create a new hook**:
   - Table: `notifications`
   - Events: `INSERT`
   - Type: Supabase Edge Function
   - Function: `send-push`

Now a new row in `notifications` sends a push to every token of that user.

## Notes

- HTTPS (or localhost) is needed for service workers and notifications.
- iPhone Safari needs the app added to the home screen before it accepts
  notifications.
- The app keeps the alert list in local storage until Supabase auth is wired.
- The sender function is not tested against a live Firebase project here.
