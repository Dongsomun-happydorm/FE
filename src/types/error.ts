export type ApiErrorCode =
  | 'AUTH_REQUIRED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'DUPLICATE_RESERVATION'
  | 'OUT_OF_STOCK'
  | 'ITEM_HAS_RESERVATIONS'
  | 'IMAGE_ALREADY_LINKED'
  | 'INVALID_CURSOR'
  | 'VALIDATION_ERROR'
  | 'UNAVAILABLE'

export interface ApiErrorBody {
  code: ApiErrorCode
  message: string
  details?: Record<string, string>
}

export class ApiError extends Error {
  readonly status: number
  readonly body: ApiErrorBody

  constructor(status: number, body: ApiErrorBody) {
    super(body.message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}
