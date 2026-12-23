import { env, getApiBaseUrl } from '@/config/env'
import { ErrorCodes, HTTP_STATUS } from '@/constants'
import { ApiError, type ApiErrorPayload } from '@/lib/api-error'
import { emitSessionExpired } from '@/lib/auth-events'
import type { HttpMethod } from '@/types/api.type'

const UPLOAD_MIN_TIMEOUT_MS = 60_000
const REFRESH_ENDPOINT = '/v1/auth/refresh'
const LOGOUT_ENDPOINT = '/v1/auth/logout'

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

export interface RequestOptions extends Omit<RequestInit, 'body' | 'method'> {
  baseUrl?: string
  params?: object
  pathParams?: Record<string, string | number>
  body?: unknown
  auth?: boolean
  timeoutMs?: number
}

function resolveEndpointUrl(
  endpoint: string,
  baseUrl: string,
  pathParams?: Record<string, string | number>,
  params?: object,
): string {
  let resolvedPath = endpoint
  if (pathParams) {
    for (const [key, value] of Object.entries(pathParams)) {
      resolvedPath = resolvedPath.replace(
        new RegExp(`:${key}\\b`, 'g'),
        encodeURIComponent(String(value)),
      )
    }
  }

  const base =
    resolvedPath.startsWith('http://') || resolvedPath.startsWith('https://')
      ? resolvedPath
      : `${baseUrl.replace(/\/+$/, '')}/${resolvedPath.replace(/^\/+/, '')}`

  if (!params) return base

  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') continue
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== null && item !== undefined && item !== '') {
          search.append(key, String(item))
        }
      }
    } else {
      search.append(key, String(value))
    }
  }

  const queryString = search.toString()
  return queryString
    ? `${base}${base.includes('?') ? '&' : '?'}${queryString}`
    : base
}

function buildRequestInit(
  method: HttpMethod,
  options: RequestOptions,
): RequestInit {
  const {
    body,
    headers: customHeaders,
    signal: callerSignal,
    timeoutMs = env.NEXT_PUBLIC_API_TIMEOUT_MS,
    baseUrl: _baseUrl,
    params: _params,
    pathParams: _pathParams,
    auth: _auth,
    ...restOptions
  } = options

  const isFormData = body instanceof FormData
  const headers = new Headers(customHeaders)

  if (isFormData) {
    headers.delete('Content-Type')
  } else if (
    method !== 'GET' &&
    body !== undefined &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }

  const effectiveTimeout = isFormData
    ? Math.max(timeoutMs, UPLOAD_MIN_TIMEOUT_MS)
    : timeoutMs
  const timeoutSignal = AbortSignal.timeout(effectiveTimeout)
  const signal = callerSignal
    ? AbortSignal.any([callerSignal, timeoutSignal])
    : timeoutSignal

  const requestInit: RequestInit = {
    method,
    credentials: 'include',
    ...restOptions,
    headers,
    signal,
  }

  if (isFormData) {
    requestInit.body = body
  } else if (method !== 'GET' && body !== undefined) {
    requestInit.body = JSON.stringify(body)
  }

  return requestInit
}

async function parseErrorPayload(response: Response): Promise<ApiErrorPayload> {
  try {
    const data: unknown = await response.json()
    if (data && typeof data === 'object') {
      return data as ApiErrorPayload
    }
  } catch {
    // Non-JSON error bodies fall back to an empty payload
  }
  return {}
}

export async function clearAuthCookies(): Promise<void> {
  try {
    await fetch(`${getApiBaseUrl()}${LOGOUT_ENDPOINT}`, {
      method: 'POST',
      credentials: 'include',
      signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT_MS),
    })
  } catch {
    // the cookies stay and the proxy keeps the person off the login page; nothing more to do here
  }
}

async function refreshAccessToken(): Promise<boolean> {
  refreshTokenPromise ??= (async () => {
    try {
      const res = await fetch(`${getApiBaseUrl()}${REFRESH_ENDPOINT}`, {
        method: 'POST',
        credentials: 'include',
        signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT_MS),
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

function isErrorWithName(error: unknown, name: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name: unknown }).name === name
  )
}

async function executeFetch(
  url: string,
  requestInit: RequestInit,
  callerSignal?: AbortSignal | null,
): Promise<Response> {
  try {
    return await fetch(url, requestInit)
  } catch (error) {
    if (callerSignal?.aborted || isErrorWithName(error, 'AbortError')) {
      throw error
    }
    if (isErrorWithName(error, 'TimeoutError')) {
      throw new ApiError(HTTP_STATUS.REQUEST_TIMEOUT, {
        message: 'Request timed out',
        errorCode: ErrorCodes.SERVICE_TIMEOUT,
      })
    }
    throw new ApiError(0, {
      message: error instanceof Error ? error.message : 'Network error',
    })
  }
}

async function parseSuccessPayload<T>(response: Response): Promise<T> {
  if (
    response.status === HTTP_STATUS.NO_CONTENT ||
    response.status === HTTP_STATUS.RESET_CONTENT ||
    response.headers.get('content-length') === '0'
  ) {
    return undefined as T
  }

  const text = await response.text()
  if (!text) {
    return undefined as T
  }
  return JSON.parse(text) as T
}

async function sendRequest<T>(
  method: HttpMethod,
  endpoint: string,
  options: RequestOptions = {},
  isRetry = false,
): Promise<T> {
  const {
    baseUrl = getApiBaseUrl(),
    pathParams,
    params,
    auth = true,
    signal: callerSignal,
  } = options

  const fullUrl = resolveEndpointUrl(endpoint, baseUrl, pathParams, params)
  const requestInit = buildRequestInit(method, options)
  const response = await executeFetch(fullUrl, requestInit, callerSignal)

  if (!response.ok) {
    const errorPayload = await parseErrorPayload(response)
    const code = errorPayload.errorCode

    if (
      response.status === HTTP_STATUS.UNAUTHORIZED &&
      code &&
      SESSION_TERMINATING_CODES.has(code)
    ) {
      if (isClient()) emitSessionExpired()
      throw new ApiError(response.status, errorPayload)
    }

    const canRefresh =
      isClient() &&
      response.status === HTTP_STATUS.UNAUTHORIZED &&
      !isRetry &&
      auth &&
      Boolean(code && REFRESHABLE_CODES.has(code))

    if (canRefresh && (await refreshAccessToken())) {
      return sendRequest<T>(method, endpoint, options, true)
    }

    throw new ApiError(response.status, errorPayload)
  }

  return parseSuccessPayload<T>(response)
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    sendRequest<T>('GET', endpoint, options),
  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    sendRequest<T>('POST', endpoint, { ...options, body }),
  put: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    sendRequest<T>('PUT', endpoint, { ...options, body }),
  patch: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    sendRequest<T>('PATCH', endpoint, { ...options, body }),
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    sendRequest<T>('DELETE', endpoint, options),
}
