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
  priceHint: number
  priceUnit: Unit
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
  | 'CONFIRMED'
  | 'PREPARING'
  | 'ON_THE_WAY'
  | 'ARRIVED'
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
  code: string
  status: OrderStatus
  events: OrderEvent[]
  actualQty?: number
  ticketId?: string
  ticketNote?: string
  sellerReadyAt?: string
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
}
