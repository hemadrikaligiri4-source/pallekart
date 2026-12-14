// Supabase Edge Function: send an FCM push for a new row in public.notifications.
// Deploy: supabase functions deploy send-push --no-verify-jwt
// Secret: supabase secrets set FCM_SERVICE_ACCOUNT="$(cat service-account.json)"
// Then add a Database Webhook on notifications INSERT that calls this function.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

type NotificationRow = {
  id: string
  user_id: string
  title_en: string
  title_te: string
  body_en: string
  body_te: string
  link: string
}

type ServiceAccount = {
  project_id: string
  client_email: string
  private_key: string
  token_uri: string
}

const b64url = (bytes: Uint8Array | string) => {
  const text = typeof bytes === 'string' ? bytes : String.fromCharCode(...bytes)
  return btoa(text).replace(/=+$/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function derFromPem(pem: string) {
  const body = pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')
  const raw = atob(body)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

async function accessToken(sa: ServiceAccount) {
  const now = Math.floor(Date.now() / 1000)
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claim = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: sa.token_uri,
      iat: now,
      exp: now + 3600,
    }),
  )
  const key = await crypto.subtle.importKey(
    'pkcs8',
    derFromPem(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = new Uint8Array(
    await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claim}`)),
  )
  const jwt = `${header}.${claim}.${b64url(signature)}`

  const res = await fetch(sa.token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  })
  if (!res.ok) throw new Error(`Token request failed: ${await res.text()}`)
  const data = (await res.json()) as { access_token: string }
  return data.access_token
}

Deno.serve(async (req) => {
  try {
    const payload = await req.json()
    // Database webhook sends { type: 'INSERT', record: {...} }.
    const row = (payload.record ?? payload) as NotificationRow
    if (!row?.user_id) return new Response('No notification row', { status: 400 })

    const saRaw = Deno.env.get('FCM_SERVICE_ACCOUNT')
    if (!saRaw) return new Response('FCM_SERVICE_ACCOUNT is not set', { status: 500 })
    const sa = JSON.parse(saRaw) as ServiceAccount

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )
    const { data: tokens, error } = await supabase
      .from('push_tokens')
      .select('token')
      .eq('user_id', row.user_id)
    if (error) throw error
    if (!tokens?.length) return new Response('No device token', { status: 200 })

    const bearer = await accessToken(sa)
    const url = `https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`

    for (const t of tokens) {
      const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: {
            token: t.token,
            notification: { title: row.title_en, body: row.body_en },
            data: { link: row.link || '/', titleTe: row.title_te, bodyTe: row.body_te },
            webpush: { fcm_options: { link: row.link || '/' } },
          },
        }),
      })
      if (!res.ok) console.error('FCM send failed', await res.text())
    }

    return new Response(JSON.stringify({ sent: tokens.length }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error(err)
    return new Response(`Error: ${(err as Error).message}`, { status: 500 })
  }
})
