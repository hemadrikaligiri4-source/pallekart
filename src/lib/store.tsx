import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { CATEGORIES, CROPS, SEED_LISTINGS, SEED_USERS } from './data'
import type {
  AppNotification,
  Category,
  Crop,
  Draft,
  Lang,
  Listing,
  Mode,
  Offer,
  Order,
  OrderStatus,
  PurchaseRequest,
  Review,
  Role,
  Unit,
  User,
} from './types'

const KEY = 'vac_state_v3'

type State = {
  lang: Lang
  categories: Category[]
  crops: Crop[]
  users: User[]
  listings: Listing[]
  requests: PurchaseRequest[]
  orders: Order[]
  reviews: Review[]
  notifications: AppNotification[]
  currentUserId: string | null
  activeRole: Role
  draft: Draft
  seq: number
}

function buildSeed(): State {
  return {
    lang: 'en',
    categories: CATEGORIES.map((c) => ({ ...c })),
    crops: CROPS.map((c) => ({ ...c })),
    users: SEED_USERS.map((u) => ({ ...u })),
    listings: SEED_LISTINGS.map((l) => ({ ...l })),
    requests: [],
    orders: [],
    reviews: [],
    notifications: [],
    currentUserId: null,
    activeRole: 'BUYER',
    draft: {},
    seq: 1,
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as State
      if (Array.isArray(parsed.listings) && Array.isArray(parsed.users)) {
        return {
          ...parsed,
          categories: Array.isArray(parsed.categories) ? parsed.categories : CATEGORIES,
          crops: Array.isArray(parsed.crops) ? parsed.crops : CROPS,
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
          orders: (Array.isArray(parsed.orders) ? parsed.orders : []).map(normalizeOrder),
        }
      }
    }
  } catch {
    /* ignore bad data */
  }
  return buildSeed()
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`
}

function code6() {
  return String(100000 + Math.floor(Math.random() * 900000))
}

function code4() {
  return String(1000 + Math.floor(Math.random() * 9000))
}

/** Older saved orders had one handover code and no phone lock. Fill the new fields. */
function normalizeOrder(o: Order): Order {
  const old = o.status as string
  // Old saves used PREPARING / ON_THE_WAY / ARRIVED. They are all one confirmed deal now.
  const status: OrderStatus =
    old === 'AWAITING_SELLER' || old === 'HANDOVER_PENDING' || old === 'COMPLETED' || old === 'DISPUTED'
      ? old
      : 'CONFIRMED'
  const legacyCode = (o as Order & { code?: string }).code
  const phoneOpen = status !== 'AWAITING_SELLER'
  return {
    ...o,
    status,
    confirmCode: o.confirmCode ?? code6(),
    deliveryCode: o.deliveryCode ?? legacyCode ?? code4(),
    phoneUnlockedAt: o.phoneUnlockedAt ?? (phoneOpen ? o.createdAt : undefined),
  }
}

/** Show a phone alert when the user has already allowed notifications. */
function browserNotify(title: string, body: string, link: string) {
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const n = new Notification(title, { body, icon: '/icon.svg', tag: link })
      n.onclick = () => {
        window.focus()
        window.location.assign(link)
      }
    }
  } catch {
    /* Some browsers block page notifications. In-app alerts still work. */
  }
}

export function slugId(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'item'
}

export function freeQty(l: Listing) {
  return Math.max(0, l.qty - l.reservedQty)
}

type RegisterInput = {
  name: string
  phone: string
  password: string
  villageId: string
  wantsBuy: boolean
  wantsSell: boolean
}

type NewListing = {
  cropId: string
  qty: number
  unit: Unit
  unitSpecKg?: number
  price: number
  negotiable: boolean
  villageId: string
  landmark: string
  harvestDate: string
  deliveryEnabled: boolean
  deliveryFee: number
  deliveryMaxKm: number
  loading: 'INCLUDED' | 'PAID'
  photo: string
}

type NewCategory = {
  nameEn: string
  nameTe: string
  noteEn: string
  noteTe: string
  img: string
}

type NewCrop = {
  categoryId: string
  nameEn: string
  nameTe: string
  aliases: string[]
  units: Unit[]
  priceHint: number
  priceUnit: Unit
  priceMin?: number
  priceMax?: number
}

type PlaceRequestInput = {
  listingId: string
  qty: number
  unit: Unit
  mode: Mode
  deliveryFee: number
  villageId: string
  address: string
  neededDate: string
  note?: string
  /** Buyer's price offer per listing unit. Defaults to the asking price. */
  askPrice?: number
}

type Api = {
  state: State
  user: User | null
  findCrop: (id: string | undefined) => Crop | undefined
  findCategory: (id: string | undefined) => Category | undefined
  addCategory: (input: NewCategory) => void
  updateCategory: (id: string, patch: Partial<NewCategory>) => void
  deleteCategory: (id: string) => void
  addCrop: (input: NewCrop) => void
  updateCrop: (id: string, patch: Partial<NewCrop>) => void
  deleteCrop: (id: string) => void
  register: (input: RegisterInput) => void
  login: (phone: string, password: string) => void
  logout: () => void
  setLang: (lang: Lang) => void
  switchRole: (role: Role) => void
  applySeller: () => void
  setDraft: (patch: Partial<Draft>) => void
  placeRequest: (input: PlaceRequestInput) => PurchaseRequest
  cancelRequest: (id: string) => void
  acceptRequest: (id: string) => void
  counterRequest: (id: string, offer: Offer) => void
  acceptCounter: (id: string) => void
  rejectRequest: (id: string, reason: string) => void
  confirmRequest: (id: string) => string
  /** Seller checks the buyer location and stock. This unlocks both phone numbers. */
  unlockOrderContact: (orderId: string) => void
  /** Seller types the 6-digit confirmation code from the buyer. */
  confirmOrderBySeller: (orderId: string, code: string) => boolean
  /** Seller types the 4-digit delivery code from the buyer after handover. */
  verifyDelivery: (orderId: string, code: string) => boolean
  completeOrder: (orderId: string, actualQty: number, paymentMode: 'CASH' | 'UPI') => void
  disputeOrder: (orderId: string, category: string, note: string) => void
  addReview: (orderId: string, stars: number, comment: string) => void
  reconfirmListing: (id: string) => void
  addListing: (input: NewListing) => string
  toggleListing: (id: string) => void
  markNotificationsRead: () => void
  savePushToken: (token: string) => void
  verifyPhone: (userId: string) => void
  verifySeller: (userId: string) => void
  rejectSeller: (userId: string) => void
  resetDemo: () => void
}

const AppCtx = createContext<Api | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* Storage can be full after many photos. Keep the app usable. */
    }
  }, [state])

  const user = state.users.find((u) => u.id === state.currentUserId) ?? null

  const advanceOrder = (orderId: string, status: OrderStatus, by: Role) =>
    setState((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderId
          ? { ...o, status, events: [...o.events, { status, at: new Date().toISOString(), by }] }
          : o,
      ),
    }))

  const notify = (
    userId: string,
    n: { titleEn: string; titleTe: string; bodyEn: string; bodyTe: string; link: string },
  ) => {
    const note: AppNotification = {
      id: uid('n'),
      userId,
      ...n,
      at: new Date().toISOString(),
      read: false,
    }
    setState((s) => ({ ...s, notifications: [note, ...s.notifications].slice(0, 200) }))
    const te = state.lang === 'te'
    browserNotify(te ? n.titleTe : n.titleEn, te ? n.bodyTe : n.bodyEn, n.link)
  }

  const api: Api = {
    state,
    user,

    findCrop(id) {
      return state.crops.find((c) => c.id === id)
    },

    findCategory(id) {
      return state.categories.find((c) => c.id === id)
    },

    addCategory(input) {
      const base = slugId(input.nameEn)
      const id = state.categories.some((c) => c.id === base) ? uid(base) : base
      setState((s) => ({
        ...s,
        categories: [...s.categories, { ...input, id }],
      }))
    },

    updateCategory(id, patch) {
      setState((s) => ({
        ...s,
        categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }))
    },

    deleteCategory(id) {
      if (state.categories.length <= 1) throw new Error('Keep at least one category.')
      if (state.crops.some((c) => c.categoryId === id))
        throw new Error('Remove the crops in this category first.')
      setState((s) => ({ ...s, categories: s.categories.filter((c) => c.id !== id) }))
    },

    addCrop(input) {
      const base = slugId(input.nameEn)
      const id = state.crops.some((c) => c.id === base) ? uid(base) : base
      setState((s) => ({ ...s, crops: [...s.crops, { ...input, id }] }))
    },

    updateCrop(id, patch) {
      setState((s) => ({
        ...s,
        crops: s.crops.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }))
    },

    deleteCrop(id) {
      if (
        state.listings.some((l) => l.cropId === id) ||
        state.requests.some((r) => r.cropId === id) ||
        state.orders.some((o) => o.cropId === id)
      )
        throw new Error('A listing or order uses this crop.')
      setState((s) => ({ ...s, crops: s.crops.filter((c) => c.id !== id) }))
    },

    register(input) {
      const phone = input.phone.replace(/\D/g, '')
      if (!/^\d{10}$/.test(phone)) throw new Error('Enter a 10-digit phone number.')
      if (input.password.length < 8) throw new Error('Password must be at least 8 characters.')
      if (!input.wantsBuy && !input.wantsSell) throw new Error('Choose Buy, Sell or Both.')
      if (state.users.some((u) => u.phone === phone))
        throw new Error('This phone number already has an account. Please log in.')
      const roles: Role[] = []
      if (input.wantsBuy) roles.push('BUYER')
      if (input.wantsSell) roles.push('SELLER')
      const newUser: User = {
        id: uid('u'),
        name: input.name.trim(),
        phone,
        password: input.password,
        villageId: input.villageId,
        roles,
        activeRole: input.wantsBuy ? 'BUYER' : 'SELLER',
        phoneVerified: false,
        sellerStatus: input.wantsSell ? 'PENDING' : 'NONE',
        rating: 0,
        deals: 0,
        createdAt: new Date().toISOString(),
      }
      setState((s) => ({
        ...s,
        users: [...s.users, newUser],
        currentUserId: newUser.id,
        activeRole: newUser.activeRole,
      }))
    },

    login(phone, password) {
      const p = phone.replace(/\D/g, '')
      const found = state.users.find((u) => u.phone === p && u.password === password)
      if (!found) throw new Error('Phone number or password is wrong.')
      setState((s) => ({
        ...s,
        currentUserId: found.id,
        activeRole: found.activeRole,
      }))
    },

    logout() {
      setState((s) => ({ ...s, currentUserId: null, draft: {} }))
    },

    setLang(lang) {
      setState((s) => ({ ...s, lang }))
    },

    switchRole(role) {
      if (!user || !user.roles.includes(role)) return
      setState((s) => ({
        ...s,
        activeRole: role,
        users: s.users.map((u) => (u.id === user.id ? { ...u, activeRole: role } : u)),
      }))
    },

    applySeller() {
      if (!user) return
      setState((s) => ({
        ...s,
        users: s.users.map((u) =>
          u.id === user.id
            ? {
                ...u,
                roles: u.roles.includes('SELLER') ? u.roles : [...u.roles, 'SELLER'],
                sellerStatus: u.sellerStatus === 'NONE' ? 'PENDING' : u.sellerStatus,
              }
            : u,
        ),
      }))
    },

    setDraft(patch) {
      setState((s) => ({ ...s, draft: { ...s.draft, ...patch } }))
    },

    placeRequest(input) {
      if (!user) throw new Error('Please log in first.')
      const listing = state.listings.find((l) => l.id === input.listingId)
      if (!listing) throw new Error('Listing not found.')
      if (listing.status !== 'ACTIVE') throw new Error('This listing is not available now.')
      if (!(input.qty > 0)) throw new Error('Enter a quantity above zero.')
      if (input.qty > freeQty(listing)) throw new Error('That quantity is no longer free.')
      if (listing.sellerId === user.id) throw new Error('This is your own listing.')
      let ask = listing.price
      if (input.askPrice != null && listing.negotiable) {
        if (input.askPrice <= 0) throw new Error('Enter a price above zero.')
        if (input.askPrice > listing.price)
          throw new Error('Your offer cannot be above the asking price.')
        if (input.askPrice < listing.price * 0.6)
          throw new Error('Your offer is too low. The lowest offer is 60% of the asking price.')
        ask = Math.round(input.askPrice)
      }
      const req: PurchaseRequest = {
        id: uid('r'),
        ref: `VAC-26-${String(state.seq).padStart(6, '0')}`,
        buyerId: user.id,
        sellerId: listing.sellerId,
        listingId: listing.id,
        cropId: listing.cropId,
        qty: input.qty,
        unit: input.unit,
        price: ask,
        mode: input.mode,
        deliveryFee: input.deliveryFee,
        villageId: input.villageId,
        address: input.address,
        neededDate: input.neededDate,
        note: input.note,
        status: 'REQUESTED',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
      }
      setState((s) => ({ ...s, requests: [req, ...s.requests], seq: s.seq + 1 }))
      const crop = state.crops.find((c) => c.id === listing.cropId)
      notify(listing.sellerId, {
        titleEn: 'New buyer request',
        titleTe: 'కొత్త కొనుగోలుదారు రిక్వెస్ట్',
        bodyEn: `${user.name} asked for ${req.qty} ${req.unit} of ${crop?.nameEn ?? 'crop'} in ${req.villageId === listing.villageId ? 'your village' : 'a nearby village'}.`,
        bodyTe: `${user.name} ${req.qty} ${req.unit} ${crop?.nameTe ?? 'పంట'} అడిగారు. ధర ${req.price}.`,
        link: `/s/request/${req.id}`,
      })
      return req
    },

    cancelRequest(id) {
      setState((s) => ({
        ...s,
        requests: s.requests.map((r) =>
          r.id === id && ['REQUESTED', 'COUNTER_OFFERED', 'SELLER_ACCEPTED'].includes(r.status)
            ? { ...r, status: 'CANCELLED' }
            : r,
        ),
      }))
    },

    acceptRequest(id) {
      const req = state.requests.find((r) => r.id === id)
      const listing = req && state.listings.find((l) => l.id === req.listingId)
      if (!req || !listing) throw new Error('Request not found.')
      if (req.qty > freeQty(listing)) throw new Error('Not enough free stock. Send a counter-offer.')
      setState((s) => ({
        ...s,
        requests: s.requests.map((r) =>
          r.id === id && r.status === 'REQUESTED' ? { ...r, status: 'SELLER_ACCEPTED' } : r,
        ),
      }))
      const seller = state.users.find((u) => u.id === req.sellerId)
      notify(req.buyerId, {
        titleEn: 'Seller accepted your price',
        titleTe: 'విక్రేత మీ ధర ఒప్పుకున్నారు',
        bodyEn: `${seller?.name ?? 'The seller'} accepted. Confirm the terms to reserve stock.`,
        bodyTe: `${seller?.name ?? 'విక్రేత'} ఒప్పుకున్నారు. ఖరారు చేస్తే స్టాక్ రిజర్వ్ అవుతుంది.`,
        link: `/b/request/${req.id}`,
      })
    },

    counterRequest(id, offer) {
      const req = state.requests.find((r) => r.id === id)
      const crop = req && state.crops.find((c) => c.id === req.cropId)
      setState((s) => ({
        ...s,
        requests: s.requests.map((r) =>
          r.id === id && r.status === 'REQUESTED'
            ? { ...r, status: 'COUNTER_OFFERED', offer }
            : r,
        ),
      }))
      if (req) {
        notify(req.buyerId, {
          titleEn: 'Seller sent a counter-offer',
          titleTe: 'విక్రేత కౌంటర్ ఆఫర్ పంపారు',
          bodyEn: `${crop?.nameEn ?? 'Crop'} at Rs ${offer.price}. Open the request to accept or cancel.`,
          bodyTe: `${crop?.nameTe ?? 'పంట'} ధర రూ ${offer.price}. ఒప్పుకోవాలా వద్దా చూడండి.`,
          link: `/b/request/${req.id}`,
        })
      }
    },

    acceptCounter(id) {
      setState((s) => ({
        ...s,
        requests: s.requests.map((r) => {
          if (r.id !== id || r.status !== 'COUNTER_OFFERED' || !r.offer) return r
          return {
            ...r,
            status: 'SELLER_ACCEPTED',
            price: r.offer.price,
            qty: r.offer.qty,
            deliveryFee: r.offer.deliveryFee,
            mode: r.offer.mode,
          }
        }),
      }))
    },

    rejectRequest(id, reason) {
      setState((s) => ({
        ...s,
        requests: s.requests.map((r) =>
          r.id === id && r.status === 'REQUESTED'
            ? { ...r, status: 'REJECTED', rejectReason: reason }
            : r,
        ),
      }))
    },

    confirmRequest(id) {
      const req = state.requests.find((r) => r.id === id)
      if (!req) throw new Error('Request not found.')
      if (req.status !== 'SELLER_ACCEPTED') throw new Error('Seller has not accepted yet.')
      if (new Date(req.expiresAt).getTime() < Date.now())
        throw new Error('This request expired. Please send a new request.')
      const listing = state.listings.find((l) => l.id === req.listingId)
      if (!listing) throw new Error('Listing not found.')
      if (req.qty > freeQty(listing)) throw new Error('Stock was taken by another buyer.')
      const orderId = uid('o')
      const order: Order = {
        id: orderId,
        ref: req.ref,
        requestId: req.id,
        buyerId: req.buyerId,
        sellerId: req.sellerId,
        listingId: req.listingId,
        cropId: req.cropId,
        qty: req.qty,
        unit: req.unit,
        unitSpecKg: listing.unitSpecKg,
        price: req.price,
        mode: req.mode,
        deliveryFee: req.deliveryFee,
        total: req.price * req.qty + req.deliveryFee,
        villageId: req.villageId,
        address: req.address,
        confirmCode: code6(),
        deliveryCode: code4(),
        status: 'AWAITING_SELLER',
        events: [{ status: 'AWAITING_SELLER', at: new Date().toISOString(), by: 'SYSTEM' }],
        createdAt: new Date().toISOString(),
      }
      setState((s) => ({
        ...s,
        requests: s.requests.map((r) => (r.id === id ? { ...r, status: 'CONFIRMED' } : r)),
        listings: s.listings.map((l) =>
          l.id === req.listingId ? { ...l, reservedQty: l.reservedQty + req.qty } : l,
        ),
        orders: [order, ...s.orders],
      }))
      const crop = state.crops.find((c) => c.id === req.cropId)
      notify(req.sellerId, {
        titleEn: 'Order to confirm',
        titleTe: 'ఖరారు చేయాల్సిన ఆర్డర్',
        bodyEn: `${crop?.nameEn ?? 'Crop'} order ${req.ref}. Check the buyer village and stock.`,
        bodyTe: `${crop?.nameTe ?? 'పంట'} ఆర్డర్ ${req.ref}. కొనుగోలుదారు ఊరు, స్టాక్ చూసుకోండి.`,
        link: `/s/order/${orderId}`,
      })
      return orderId
    },

    unlockOrderContact(orderId) {
      const order = state.orders.find((o) => o.id === orderId)
      if (!order || order.status !== 'AWAITING_SELLER') return
      const at = new Date().toISOString()
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id === orderId ? { ...o, sellerConfirmedAt: at, phoneUnlockedAt: at } : o,
        ),
      }))
      const crop = state.crops.find((c) => c.id === order.cropId)
      notify(order.buyerId, {
        titleEn: 'Seller confirmed your location',
        titleTe: 'విక్రేత మీ లొకేషన్ ఖరారు చేశారు',
        bodyEn: `${crop?.nameEn ?? 'Order'} ${order.ref}: the seller phone number is now visible. Call and share the confirmation code.`,
        bodyTe: `${crop?.nameTe ?? 'ఆర్డర్'} ${order.ref}: విక్రేత ఫోన్ నంబర్ ఇప్పుడు కనిపిస్తుంది. కాల్ చేసి కన్ఫర్మేషన్ కోడ్ చెప్పండి.`,
        link: `/b/order/${order.id}`,
      })
    },

    confirmOrderBySeller(orderId, code) {
      const order = state.orders.find((o) => o.id === orderId)
      if (!order || order.status !== 'AWAITING_SELLER') return false
      if (order.confirmCode !== code.trim()) return false
      advanceOrder(orderId, 'CONFIRMED', 'SELLER')
      const crop = state.crops.find((c) => c.id === order.cropId)
      notify(order.buyerId, {
        titleEn: 'Order confirmed',
        titleTe: 'ఆర్డర్ ఖరారైంది',
        bodyEn: `${crop?.nameEn ?? 'Order'} ${order.ref} is confirmed. Get the delivery code after handover.`,
        bodyTe: `${crop?.nameTe ?? 'ఆర్డర్'} ${order.ref} ఖరారైంది. సరుకు అందిన తర్వాత డెలివరీ కోడ్ ఇవ్వండి.`,
        link: `/b/order/${order.id}`,
      })
      return true
    },

    verifyDelivery(orderId, code) {
      const order = state.orders.find((o) => o.id === orderId)
      if (!order || order.status !== 'CONFIRMED' || order.deliveryCode !== code.trim()) return false
      advanceOrder(orderId, 'HANDOVER_PENDING', 'SELLER')
      const crop = state.crops.find((c) => c.id === order.cropId)
      notify(order.buyerId, {
        titleEn: 'Seller marked the delivery',
        titleTe: 'విక్రేత డెలివరీ నమోదు చేశారు',
        bodyEn: `${crop?.nameEn ?? 'Order'} ${order.ref}: check the quantity and record your payment.`,
        bodyTe: `${crop?.nameTe ?? 'ఆర్డర్'} ${order.ref}: పరిమాణం చూసి చెల్లింపు నమోదు చేయండి.`,
        link: `/b/order/${order.id}`,
      })
      return true
    },

    completeOrder(orderId, actualQty, paymentMode) {
      const order = state.orders.find((o) => o.id === orderId)
      if (!order || order.status !== 'HANDOVER_PENDING') return
      if (!(actualQty > 0)) return
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'COMPLETED',
                actualQty,
                paymentMode,
                paymentStatus: 'PAID',
                events: [...o.events, { status: 'COMPLETED', at: new Date().toISOString(), by: 'BUYER' }],
              }
            : o,
        ),
        listings: s.listings.map((l) =>
          l.id === order.listingId
            ? {
                ...l,
                qty: Math.max(0, l.qty - actualQty),
                reservedQty: Math.max(0, l.reservedQty - order.qty),
                status: l.qty - actualQty <= 0 ? 'SOLD_OUT' : l.status,
              }
            : l,
        ),
        users: s.users.map((u) =>
          u.id === order.sellerId
            ? { ...u, deals: u.deals + 1 }
            : u,
        ),
      }))
      const crop = state.crops.find((c) => c.id === order.cropId)
      notify(order.sellerId, {
        titleEn: 'Order completed',
        titleTe: 'ఆర్డర్ పూర్తయింది',
        bodyEn: `${crop?.nameEn ?? 'Order'} ${order.ref}: buyer paid by ${paymentMode === 'UPI' ? 'UPI' : 'cash'}.`,
        bodyTe: `${crop?.nameTe ?? 'ఆర్డర్'} ${order.ref}: కొనుగోలుదారు ${paymentMode === 'UPI' ? 'UPI' : 'నగదు'} చెల్లించారు.`,
        link: `/s/order/${order.id}`,
      })
    },

    disputeOrder(orderId, category, note) {
      const ticketId = `TKT-${Math.floor(10000 + Math.random() * 90000)}`
      const ticketNote = note.trim() ? `${category} - ${note.trim()}` : category
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'DISPUTED',
                ticketId,
                ticketNote,
                events: [...o.events, { status: 'DISPUTED', at: new Date().toISOString(), by: 'BUYER' }],
              }
            : o,
        ),
      }))
    },

    addReview(orderId, stars, comment) {
      const review: Review = {
        id: uid('rev'),
        orderId,
        stars,
        comment,
        at: new Date().toISOString(),
      }
      setState((s) => {
        const order = s.orders.find((o) => o.id === orderId)
        if (!order) return s
        return {
          ...s,
          reviews: [review, ...s.reviews],
          users: s.users.map((u) => {
            if (u.id !== order.sellerId) return u
            const deals = Math.max(1, u.deals)
            const rating = Math.round(((u.rating * (deals - 1) + stars) / deals) * 10) / 10
            return { ...u, rating }
          }),
        }
      })
    },

    reconfirmListing(id) {
      setState((s) => ({
        ...s,
        listings: s.listings.map((l) =>
          l.id === id ? { ...l, stockConfirmedAt: new Date().toISOString() } : l,
        ),
      }))
    },

    addListing(input) {
      if (!user) throw new Error('Please log in first.')
      if (user.sellerStatus !== 'VERIFIED')
        throw new Error('Admin must verify your phone and seller profile first.')
      const listing: Listing = {
        id: uid('l'),
        sellerId: user.id,
        cropId: input.cropId,
        qty: input.qty,
        reservedQty: 0,
        unit: input.unit,
        unitSpecKg: input.unitSpecKg,
        price: input.price,
        negotiable: input.negotiable,
        photos: [input.photo],
        villageId: input.villageId,
        landmark: input.landmark,
        harvestDate: input.harvestDate,
        stockConfirmedAt: new Date().toISOString(),
        status: 'ACTIVE',
        delivery: {
          enabled: input.deliveryEnabled,
          maxKm: input.deliveryMaxKm,
          fee: input.deliveryFee,
          villages: [],
        },
        loading: input.loading,
        createdAt: new Date().toISOString(),
      }
      setState((s) => ({ ...s, listings: [listing, ...s.listings] }))
      return listing.id
    },

    toggleListing(id) {
      setState((s) => ({
        ...s,
        listings: s.listings.map((l) =>
          l.id === id
            ? { ...l, status: l.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' }
            : l,
        ),
      }))
    },

    verifyPhone(userId) {
      setState((s) => ({
        ...s,
        users: s.users.map((u) => (u.id === userId ? { ...u, phoneVerified: true } : u)),
      }))
    },

    verifySeller(userId) {
      setState((s) => ({
        ...s,
        users: s.users.map((u) =>
          u.id === userId ? { ...u, sellerStatus: 'VERIFIED', phoneVerified: true } : u,
        ),
      }))
    },

    rejectSeller(userId) {
      setState((s) => ({
        ...s,
        users: s.users.map((u) =>
          u.id === userId ? { ...u, sellerStatus: 'REJECTED' } : u,
        ),
      }))
    },

    markNotificationsRead() {
      if (!user) return
      setState((s) => ({
        ...s,
        notifications: s.notifications.map((n) =>
          n.userId === user.id && !n.read ? { ...n, read: true } : n,
        ),
      }))
    },

    savePushToken(token) {
      if (!user) return
      setState((s) => ({
        ...s,
        users: s.users.map((u) => (u.id === user.id ? { ...u, fcmToken: token } : u)),
      }))
    },

    resetDemo() {
      localStorage.removeItem(KEY)
      setState(buildSeed())
    },
  }

  return <AppCtx.Provider value={api}>{children}</AppCtx.Provider>
}

export function useApp() {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

export function useL() {
  const { state } = useApp()
  return (en: string, te: string) => (state.lang === 'te' ? te : en)
}

export type { Api, State, NewCategory, NewCrop, NewListing, PlaceRequestInput }
