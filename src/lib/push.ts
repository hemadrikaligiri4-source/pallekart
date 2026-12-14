/**
 * Push alerts.
 *
 * Two layers:
 * 1. The browser Notification API. This works now, on this device, while the
 *    app is open (and for local events).
 * 2. Firebase Cloud Messaging (FCM). This sends a message from a server to a
 *    closed app. It needs a Firebase project and the VITE_FIREBASE_* values in
 *    .env. Without them the app keeps working with layer 1 only.
 */

type Env = Record<string, string | undefined>
const env = import.meta.env as unknown as Env

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: env.VITE_FIREBASE_APP_ID ?? '',
}
const vapidKey = env.VITE_FIREBASE_VAPID_KEY ?? ''

export const pushConfigured = Boolean(
  config.apiKey && config.projectId && config.messagingSenderId && config.appId && vapidKey,
)

export type PushState = 'GRANTED' | 'DENIED' | 'DEFAULT' | 'UNSUPPORTED'

export function permissionState(): PushState {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'UNSUPPORTED'
  return Notification.permission === 'granted'
    ? 'GRANTED'
    : Notification.permission === 'denied'
      ? 'DENIED'
      : 'DEFAULT'
}

export type EnableResult = {
  ok: boolean
  permission: PushState
  token?: string
  /** True when FCM is set up, so the server can also reach a closed app. */
  serverPush: boolean
  message: string
}

// Hide the CDN import from the bundler. FCM is optional.
const importEsm = (url: string): Promise<Record<string, any>> =>
  new Function('u', 'return import(u)')(url) as Promise<Record<string, any>>

const SDK = 'https://www.gstatic.com/firebasejs/10.14.1'

/**
 * Ask for notification permission and, when Firebase keys exist, get the
 * FCM device token. Call this from a button click.
 */
export async function enablePush(): Promise<EnableResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { ok: false, permission: 'UNSUPPORTED', serverPush: false, message: 'This browser has no notification support.' }
  }

  let asked = Notification.permission
  if (asked === 'default') {
    try {
      asked = await Notification.requestPermission()
    } catch {
      return {
        ok: false,
        permission: 'DEFAULT',
        serverPush: false,
        message: 'This browser did not answer the alert request. Try again from a normal tab.',
      }
    }
  }
  if (asked !== 'granted') {
    return {
      ok: false,
      permission: asked === 'denied' ? 'DENIED' : 'DEFAULT',
      serverPush: false,
      message: 'Alerts are off. Allow notifications in the browser settings.',
    }
  }

  if (!pushConfigured) {
    return {
      ok: true,
      permission: 'GRANTED',
      serverPush: false,
      message: 'Phone alerts are on for this browser. Server push needs Firebase keys.',
    }
  }

  try {
    if (!('serviceWorker' in navigator)) throw new Error('no service worker')
    const params = new URLSearchParams(config as Record<string, string>)
    const reg = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${params.toString()}`, {
      scope: '/firebase-cloud-messaging-push-scope',
    })
    const [appMod, msgMod] = await Promise.all([importEsm(`${SDK}/firebase-app.js`), importEsm(`${SDK}/firebase-messaging.js`)])
    const app = appMod.initializeApp(config)
    const messaging = msgMod.getMessaging(app)
    const token = (await msgMod.getToken(messaging, { vapidKey, serviceWorkerRegistration: reg })) as string
    msgMod.onMessage(messaging, (payload: { notification?: { title?: string; body?: string } }) => {
      const n = payload.notification
      if (!n?.title) return
      new Notification(n.title, { body: n.body ?? '', icon: '/icon.svg' })
    })
    return {
      ok: true,
      permission: 'GRANTED',
      token,
      serverPush: true,
      message: 'Alerts are on. This device can get messages from the server.',
    }
  } catch {
    return {
      ok: true,
      permission: 'GRANTED',
      serverPush: false,
      message: 'Phone alerts are on for this browser. The server push setup is not complete. See NOTIFICATIONS.md.',
    }
  }
}
