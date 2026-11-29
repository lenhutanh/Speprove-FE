export interface ApiErrorPayload {
  message?: string
  errorCode?: string
  errors?: Record<string, string>
}

export class ApiError extends Error {
  readonly status: number
  readonly errorCode?: string
  readonly errors?: Record<string, string>

  constructor(status: number, payload: ApiErrorPayload = {}) {
    super(payload.message || `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.errorCode = payload.errorCode
    this.errors = payload.errors
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
