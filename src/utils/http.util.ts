import { ErrorCodes } from '@/constants'
import envConfig, { getApiBaseUrl } from '@/envConfig'
import { ApiError, type ApiErrorPayload } from '@/lib/api-error'
import { emitSessionExpired } from '@/lib/auth-events'
import { ApiConfig, Payload } from '@/types/api.type'

const UPLOAD_MIN_TIMEOUT_MS = 60_000

const SESSION_TERMINATING_CODES = new Set<string>([
  ErrorCodes.SESSION_EXPIRED,
  ErrorCodes.SESSION_REPLACED,
  ErrorCodes.TOKEN_REUSED,
  ErrorCodes.INVALID_TOKEN,
])

const REFRESHABLE_CODES = new Set<string>([
  ErrorCodes.TOKEN_EXPIRED,
  ErrorCodes.TOKEN_MISSING,
])

let refreshTokenPromise: Promise<boolean> | null = null

const isClient = () => typeof window !== 'undefined'

function normalizeHeaders(
  headersInit: HeadersInit | undefined,
): Record<string, string> {
  if (!headersInit) return {}
  if (headersInit instanceof Headers) {
    return Object.fromEntries(headersInit.entries())
  }
  if (Array.isArray(headersInit)) {
    return Object.fromEntries(headersInit)
  }
  return headersInit
}

function buildUrl(
  template: string,
  pathParams: Record<string, string | number>,
  params: object,
): string {
  let url = template
  for (const [key, value] of Object.entries(pathParams)) {
    url = url.replaceAll(`:${key}`, encodeURIComponent(String(value)))
  }

  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== '') {
      search.append(key, String(value))
    }
  }

  const queryString = search.toString()
  return queryString ? `${url}?${queryString}` : url
}

function buildFetchOptions(
  apiConfig: ApiConfig,
  payload: Payload,
): RequestInit {
  const { method, isUpload, headers } = apiConfig
  const { body, options = {} } = payload
  const {
    headers: optionHeaders,
    signal: callerSignal,
    ...restOptions
  } = options

  const isFormDataUpload = Boolean(isUpload && body instanceof FormData)

  const mergedHeaders: Record<string, string> = {
    ...(isFormDataUpload ? {} : { 'Content-Type': 'application/json' }),
    ...headers,
    ...normalizeHeaders(optionHeaders),
  }

  if (isFormDataUpload) {
    delete mergedHeaders['Content-Type']
  }

  const timeoutMs = isFormDataUpload
    ? Math.max(envConfig.NEXT_PUBLIC_API_TIMEOUT_MS, UPLOAD_MIN_TIMEOUT_MS)
    : envConfig.NEXT_PUBLIC_API_TIMEOUT_MS
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const signal = callerSignal
    ? AbortSignal.any([callerSignal, timeoutSignal])
    : timeoutSignal

  const fetchOptions: RequestInit = {
    method,
    credentials: 'include',
    ...restOptions,
    headers: mergedHeaders,
    signal,
  }

  if (isFormDataUpload) {
    fetchOptions.body = body as FormData
  } else if (method !== 'GET' && body !== undefined) {
    fetchOptions.body = JSON.stringify(body)
  }

  return fetchOptions
}

async function parseErrorPayload(response: Response): Promise<ApiErrorPayload> {
  try {
    const data: unknown = await response.json()
    if (data && typeof data === 'object') {
      return data as ApiErrorPayload
    }
  } catch {
    // Response body is not JSON
  }
  return {}
}

async function refreshAccessToken(): Promise<boolean> {
  refreshTokenPromise ??= (async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        signal: AbortSignal.timeout(envConfig.NEXT_PUBLIC_API_TIMEOUT_MS),
      })
      if (!res.ok) throw new Error('Refresh failed')
      return true
    } catch {
      if (isClient()) emitSessionExpired()
      return false
    } finally {
      refreshTokenPromise = null
    }
  })()

  return refreshTokenPromise
}

async function executeFetch(
  fullUrl: string,
  fetchOptions: RequestInit,
): Promise<Response> {
  try {
    return await fetch(fullUrl, fetchOptions)
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new ApiError(408, {
        message: 'Request timed out',
        errorCode: ErrorCodes.SERVICE_TIMEOUT,
      })
    }
    throw new ApiError(0, {
      message: error instanceof Error ? error.message : 'Network error',
    })
  }
}

const sendRequest = async <T>(
  apiConfig: ApiConfig,
  payload: Payload = {},
  isRetry = false,
): Promise<T> => {
  const { params = {}, pathParams = {} } = payload
  const fullUrl = buildUrl(apiConfig.baseUrl, pathParams, params)
  const fetchOptions = buildFetchOptions(apiConfig, payload)
  const response = await executeFetch(fullUrl, fetchOptions)

  if (!response.ok) {
    const errorPayload = await parseErrorPayload(response)
    const code = errorPayload.errorCode

    if (
      response.status === 401 &&
      code &&
      SESSION_TERMINATING_CODES.has(code)
    ) {
      if (isClient()) emitSessionExpired()
      throw new ApiError(response.status, errorPayload)
    }

    const canRefresh =
      response.status === 401 &&
      !isRetry &&
      !apiConfig.ignoreAuth &&
      Boolean(code && REFRESHABLE_CODES.has(code))

    if (canRefresh && (await refreshAccessToken())) {
      return sendRequest<T>(apiConfig, payload, true)
    }

    throw new ApiError(response.status, errorPayload)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export const http = {
  get: <T>(config: ApiConfig, payload?: Payload) =>
    sendRequest<T>(config, payload),
  post: <T>(config: ApiConfig, payload?: Payload) =>
    sendRequest<T>(config, payload),
  put: <T>(config: ApiConfig, payload?: Payload) =>
    sendRequest<T>(config, payload),
  patch: <T>(config: ApiConfig, payload?: Payload) =>
    sendRequest<T>(config, payload),
  delete: <T>(config: ApiConfig, payload?: Payload) =>
    sendRequest<T>(config, payload),
}
