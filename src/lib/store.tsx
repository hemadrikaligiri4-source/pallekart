import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { SEED_LISTINGS, SEED_USERS } from './data'
import type {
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

const KEY = 'vac_state_v1'

type State = {
  lang: Lang
  users: User[]
  listings: Listing[]
  requests: PurchaseRequest[]
  orders: Order[]
  reviews: Review[]
  currentUserId: string | null
  activeRole: Role
  draft: Draft
  seq: number
}

function buildSeed(): State {
  return {
    lang: 'en',
    users: SEED_USERS.map((u) => ({ ...u })),
    listings: SEED_LISTINGS.map((l) => ({ ...l })),
    requests: [],
    orders: [],
    reviews: [],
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
      if (Array.isArray(parsed.listings) && Array.isArray(parsed.users)) return parsed
    }
  } catch {
    /* ignore bad data */
  }
  return buildSeed()
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`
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
}

type Api = {
  state: State
  user: User | null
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
  markReady: (orderId: string) => void
  markPreparing: (orderId: string) => void
  markOnTheWay: (orderId: string) => void
  markArrived: (orderId: string) => void
  verifyHandover: (orderId: string, code: string) => boolean
  completeOrder: (orderId: string, actualQty: number) => void
  disputeOrder: (orderId: string, category: string, note: string) => void
  addReview: (orderId: string, stars: number, comment: string) => void
  reconfirmListing: (id: string) => void
  addListing: (input: NewListing) => string
  toggleListing: (id: string) => void
  verifyPhone: (userId: string) => void
  verifySeller: (userId: string) => void
  rejectSeller: (userId: string) => void
  resetDemo: () => void
}

const AppCtx = createContext<Api | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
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

  const api: Api = {
    state,
    user,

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
      if (input.qty > freeQty(listing)) throw new Error('That quantity is no longer free.')
      if (listing.sellerId === user.id) throw new Error('This is your own listing.')
      const req: PurchaseRequest = {
        id: uid('r'),
        ref: `VAC-26-${String(state.seq).padStart(6, '0')}`,
        buyerId: user.id,
        sellerId: listing.sellerId,
        listingId: listing.id,
        cropId: listing.cropId,
        qty: input.qty,
        unit: input.unit,
        price: listing.price,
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
    },

    counterRequest(id, offer) {
      setState((s) => ({
        ...s,
        requests: s.requests.map((r) =>
          r.id === id && r.status === 'REQUESTED'
            ? { ...r, status: 'COUNTER_OFFERED', offer }
            : r,
        ),
      }))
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
        code: String(1000 + Math.floor(Math.random() * 9000)),
        status: 'CONFIRMED',
        events: [{ status: 'CONFIRMED', at: new Date().toISOString(), by: 'SYSTEM' }],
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
      return orderId
    },

    markReady(orderId) {
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                sellerReadyAt: new Date().toISOString(),
                events: [
                  ...o.events,
                  { status: 'CONFIRMED', at: new Date().toISOString(), by: 'SELLER' },
                ],
              }
            : o,
        ),
      }))
    },

    markPreparing(orderId) {
      advanceOrder(orderId, 'PREPARING', 'SELLER')
    },

    markOnTheWay(orderId) {
      advanceOrder(orderId, 'ON_THE_WAY', 'SELLER')
    },

    markArrived(orderId) {
      advanceOrder(orderId, 'ARRIVED', 'SELLER')
    },

    verifyHandover(orderId, code) {
      const order = state.orders.find((o) => o.id === orderId)
      if (!order || order.code !== code.trim()) return false
      advanceOrder(orderId, 'HANDOVER_PENDING', 'SELLER')
      return true
    },

    completeOrder(orderId, actualQty) {
      const order = state.orders.find((o) => o.id === orderId)
      if (!order) return
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'COMPLETED',
                actualQty,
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

export type { Api, State, NewListing, PlaceRequestInput }
