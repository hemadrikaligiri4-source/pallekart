export type Lang = 'en' | 'te'
export type Role = 'BUYER' | 'SELLER' | 'ADMIN'
export type Unit =
  | 'bundle'
  | 'kg'
  | 'quintal'
  | 'tonne'
  | 'bag'
  | 'crate'
  | 'trolley'
  | 'dozen'
  | 'piece'
  | 'jar'
  | 'litre'
export type Mode = 'PICKUP' | 'SELLER_DELIVERY'
export type SellerStatus = 'NONE' | 'PENDING' | 'VERIFIED' | 'REJECTED'

export type User = {
  id: string
  name: string
  phone: string
  password: string
  villageId: string
  roles: Role[]
  activeRole: Role
  phoneVerified: boolean
  sellerStatus: SellerStatus
  rating: number
  deals: number
  createdAt: string
  /** Firebase Cloud Messaging device token, saved when the user allows alerts. */
  fcmToken?: string
}

export type Village = {
  id: string
  nameEn: string
  nameTe: string
  mandal: string
  mandalTe: string
  district: string
  lat: number
  lng: number
}

export type Category = {
  id: string
  nameEn: string
  nameTe: string
  img: string
  noteEn: string
  noteTe: string
}

export type Crop = {
  id: string
  categoryId: string
  nameEn: string
  nameTe: string
  aliases: string[]
  units: Unit[]
  /** App base price, in priceUnit. The app sets this, not the seller. */
  priceHint: number
  priceUnit: Unit
  /** Lowest price a seller may set, in priceUnit. Empty means auto band. */
  priceMin?: number
  /** Highest price a seller may set, in priceUnit. Empty means auto band. */
  priceMax?: number
}

export type Delivery = {
  enabled: boolean
  maxKm: number
  fee: number
  villages: string[]
}

export type Listing = {
  id: string
  sellerId: string
  cropId: string
  qty: number
  reservedQty: number
  unit: Unit
  unitSpecKg?: number
  price: number
  negotiable: boolean
  photos: string[]
  villageId: string
  landmark: string
  harvestDate: string
  stockConfirmedAt: string
  status: 'ACTIVE' | 'PAUSED' | 'SOLD_OUT'
  delivery: Delivery
  loading: 'INCLUDED' | 'PAID'
  createdAt: string
}

export type Offer = {
  price: number
  qty: number
  deliveryFee: number
  mode: Mode
  note?: string
}

export type RequestStatus =
  | 'REQUESTED'
  | 'COUNTER_OFFERED'
  | 'SELLER_ACCEPTED'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'EXPIRED'

export type PurchaseRequest = {
  id: string
  ref: string
  buyerId: string
  sellerId: string
  listingId: string
  cropId: string
  qty: number
  unit: Unit
  price: number
  mode: Mode
  deliveryFee: number
  villageId: string
  address: string
  neededDate: string
  note?: string
  status: RequestStatus
  offer?: Offer
  rejectReason?: string
  createdAt: string
  expiresAt: string
}

export type OrderStatus =
  | 'AWAITING_SELLER'
  | 'CONFIRMED'
  | 'HANDOVER_PENDING'
  | 'COMPLETED'
  | 'DISPUTED'

export type OrderEvent = { status: OrderStatus; at: string; by: Role | 'SYSTEM' }

export type Order = {
  id: string
  ref: string
  requestId: string
  buyerId: string
  sellerId: string
  listingId: string
  cropId: string
  qty: number
  unit: Unit
  unitSpecKg?: number
  price: number
  mode: Mode
  deliveryFee: number
  total: number
  villageId: string
  address: string
  /** 6-digit order confirmation code. The buyer reads it to the seller on the phone. */
  confirmCode: string
  /** 4-digit code the buyer gives after delivery. The seller enters it to close the order. */
  deliveryCode: string
  /** Set when the seller checks the buyer location and stock. Phone numbers unlock then. */
  sellerConfirmedAt?: string
  phoneUnlockedAt?: string
  status: OrderStatus
  events: OrderEvent[]
  actualQty?: number
  paymentMode?: 'CASH' | 'UPI'
  paymentStatus?: 'PENDING' | 'PAID'
  ticketId?: string
  ticketNote?: string
  createdAt: string
}

export type Review = {
  id: string
  orderId: string
  stars: number
  comment: string
  at: string
}

export type Draft = {
  cropId?: string
  qty?: number
  unit?: Unit
  neededDate?: string
  villageId?: string
  radius?: number
  /** Exact point from the phone GPS, or from a landmark search. */
  lat?: number
  lng?: number
  landmark?: string
}

export type AppNotification = {
  id: string
  userId: string
  titleEn: string
  titleTe: string
  bodyEn: string
  bodyTe: string
  link: string
  at: string
  read: boolean
}
