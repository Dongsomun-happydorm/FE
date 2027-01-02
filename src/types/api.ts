// ─── 공통 페이지네이션 ────────────────────────────────────────────────────────

export interface Page<T> {
  items: T[]
  nextCursor: string | null
}

// ─── 프로필 ───────────────────────────────────────────────────────────────────

export interface Profile {
  id: string
  displayName: string
  zoneCode: 'MALE' | 'FEMALE' | 'COMMON'
  floor: string
  authStatus: string
}

// ─── 예약 ─────────────────────────────────────────────────────────────────────

export interface Reservation {
  id: string
  itemId: string
  status: 'reserved' | 'received'
  quantity: number
  createdAt: string
  receivedAt: string | null
}

// ─── 물품 ─────────────────────────────────────────────────────────────────────

export interface ApiItem {
  id: string
  ownerId: string
  owner: { displayName: string }
  locationId: string
  zoneCode: 'MALE' | 'FEMALE' | 'COMMON'
  building: string
  floor: string
  name: string
  quantity: number
  totalQuantity: number
  unit: string
  location: string
  locationNote: string | null
  memo: string | null
  images: string[]
  imageIds: string[]
  status: 'sharing' | 'closed' | 'completed'
  createdAt: string
  isOwner: boolean
  viewerReservation: Reservation | null
}

export interface ReservationEntry {
  reservation: Reservation
  item: ApiItem | null
  itemDeleted: boolean
}
