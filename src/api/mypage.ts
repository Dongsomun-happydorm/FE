import { apiClient } from '@/api/client'
import type { Profile, ApiItem, ReservationEntry, Page } from '@/types/api'

export interface ItemListParams {
  limit?: number
  cursor?: string | null
  status?: 'sharing' | 'closed' | 'completed' | null
}

export const getProfile = () =>
  apiClient.get<Profile>('/me').then((res) => res.data)

export const getMyItems = (params?: ItemListParams) =>
  apiClient.get<Page<ApiItem>>('/me/items', { params }).then((res) => res.data)

export const getMyReservations = (params?: ItemListParams) =>
  apiClient.get<Page<ReservationEntry>>('/me/reservations', { params }).then((res) => res.data)
