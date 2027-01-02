import axios from 'axios'
import { ApiError } from '@/types/error'
import type { ApiErrorBody } from '@/types/error'
import { CURRENT_USER_ID } from '@/data/sharingItems'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'X-Dev-User': CURRENT_USER_ID,
  },
})

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (axios.isAxiosError(err) && err.response) {
      throw new ApiError(err.response.status, err.response.data as ApiErrorBody)
    }
    throw err
  },
)
