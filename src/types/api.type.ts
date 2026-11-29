export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

export type PaginationMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export type ApiConfig = {
  baseUrl: string
  headers?: Record<string, string>
  method: HttpMethod
  ignoreAuth?: boolean
  isUpload?: boolean
}

export type ApiConfigGroup = {
  [key: string]: ApiConfig | ApiConfigGroup | string
}

export type QueryParamValue = string | number | boolean | null | undefined

export type Payload = {
  params?: object
  pathParams?: Record<string, string | number>
  body?: unknown
  options?: RequestInit
}

export type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
  meta?: PaginationMeta
  errorCode?: string
  errors?: Record<string, string>
}
