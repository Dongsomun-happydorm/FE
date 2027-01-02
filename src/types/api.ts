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

// ─── 물품 ─────────────────────────────────────────────────────────────────────

export interface ApiItem {
  id: string
  name: string
  quantity: number
  totalQuantity: number
  unit: string
  location: string
  locationNote: string | null
  status: 'sharing' | 'closed' | 'completed'
  images: string[]
  imageIds: string[]
  isOwner: boolean
  building: string
  floor: string
  zoneCode: 'MALE' | 'FEMALE' | 'COMMON'
  createdAt: string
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

export interface ReservationEntry {
  reservation: Reservation
  item: ApiItem | null
  itemDeleted: boolean
}
