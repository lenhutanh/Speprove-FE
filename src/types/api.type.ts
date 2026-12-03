export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

export type PaginationMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export type QueryParamValue = string | number | boolean | null | undefined

export type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
  meta?: PaginationMeta
  errorCode?: string
  errors?: Record<string, string>
}
