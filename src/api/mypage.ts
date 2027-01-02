import { apiClient } from '@/api/client'
import type { Profile, ApiItem, ReservationEntry, Page } from '@/types/api'

export const getProfile = () =>
  apiClient.get<Profile>('/me').then((res) => res.data)

export const getMyItems = () =>
  apiClient.get<Page<ApiItem>>('/me/items').then((res) => res.data)

export const getMyReservations = () =>
  apiClient.get<Page<ReservationEntry>>('/me/reservations').then((res) => res.data)
