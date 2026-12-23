import { ErrorCodes, HTTP_STATUS } from '@/constants'
import { apiClient, clearAuthCookies } from '@/lib/api-client'
import { ApiError } from '@/lib/api-error'
import { onSessionExpired } from '@/lib/auth-events'
import { server } from '@/testing/server'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'

const API_BASE = 'http://localhost:5000/api'

describe('[AC14] apiClient', () => {
  it('resolves relative paths, word-boundary pathParams, and array params', async () => {
    let capturedUrl = ''
    server.use(
      http.get(`${API_BASE}/v1/items/42/keys/k1`, ({ request }) => {
        capturedUrl = request.url
        return HttpResponse.json({ success: true, data: { ok: true } })
      }),
    )

    const res = await apiClient.get<{
      success: boolean
      data: { ok: boolean }
    }>('/v1/items/:id/keys/:idempotencyKey', {
      pathParams: { id: 42, idempotencyKey: 'k1' },
      params: { tag: ['a', 'b'], empty: '' },
    })

    expect(res.data.ok).toBe(true)
    const parsed = new URL(capturedUrl)
    expect(parsed.searchParams.getAll('tag')).toEqual(['a', 'b'])
    expect(parsed.searchParams.has('empty')).toBe(false)
  })

  it('auto-detects FormData and omits Content-Type header', async () => {
    let seenContentType: string | null = null
    server.use(
      http.post(`${API_BASE}/v1/upload`, ({ request }) => {
        seenContentType = request.headers.get('Content-Type')
        return HttpResponse.json({ success: true, data: null })
      }),
    )

    const formData = new FormData()
    formData.append('file', new Blob(['audio']), 'sample.wav')

    await apiClient.post('/v1/upload', formData)
    expect(seenContentType).toContain('multipart/form-data')
  })

  it('preserves AbortError when callerSignal aborts and throws ApiError(408) on timeout', async () => {
    const controller = new AbortController()
    controller.abort()

    await expect(
      apiClient.get('/v1/aborted', { signal: controller.signal }),
    ).rejects.toMatchObject({ name: 'AbortError' })

    server.use(
      http.get(`${API_BASE}/v1/slow`, async () => {
        await new Promise((resolve) => setTimeout(resolve, 100))
        return HttpResponse.json({ success: true })
      }),
    )

    await expect(
      apiClient.get('/v1/slow', { timeoutMs: 10 }),
    ).rejects.toMatchObject({
      status: HTTP_STATUS.REQUEST_TIMEOUT,
      errorCode: ErrorCodes.SERVICE_TIMEOUT,
    })
  })

  it('refreshes on TOKEN_EXPIRED and emits sessionExpired on SESSION_EXPIRED', async () => {
    let attempts = 0
    server.use(
      http.get(`${API_BASE}/v1/protected`, () => {
        attempts += 1
        if (attempts === 1) {
          return HttpResponse.json(
            { errorCode: ErrorCodes.TOKEN_EXPIRED, message: 'Expired' },
            { status: HTTP_STATUS.UNAUTHORIZED },
          )
        }
        return HttpResponse.json({ success: true, data: 'ok' })
      }),
      http.post(`${API_BASE}/v1/auth/refresh`, () => {
        return HttpResponse.json({ success: true })
      }),
    )

    const res = await apiClient.get<{ success: boolean; data: string }>(
      '/v1/protected',
    )
    expect(res.data).toBe('ok')
    expect(attempts).toBe(2)

    const listener = vi.fn()
    const unsubscribe = onSessionExpired(listener)
    server.use(
      http.get(`${API_BASE}/v1/protected`, () => {
        return HttpResponse.json(
          { errorCode: ErrorCodes.SESSION_EXPIRED, message: 'Session ended' },
          { status: HTTP_STATUS.UNAUTHORIZED },
        )
      }),
    )

    await expect(apiClient.get('/v1/protected')).rejects.toBeInstanceOf(
      ApiError,
    )
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
  })

  it('merges custom headers without dropping default Content-Type and throws ApiError on 4xx/5xx/network failure', async () => {
    let seenHeaders: Record<string, string> = {}
    server.use(
      http.post(`${API_BASE}/v1/echo`, ({ request }) => {
        seenHeaders = {
          contentType: request.headers.get('Content-Type') ?? '',
          custom: request.headers.get('X-Custom') ?? '',
        }
        return HttpResponse.json({ success: true, data: null })
      }),
    )

    await apiClient.post(
      '/v1/echo',
      { a: 1 },
      { headers: { 'X-Custom': 'yes' } },
    )
    expect(seenHeaders).toEqual({
      contentType: 'application/json',
      custom: 'yes',
    })

    server.use(
      http.get(`${API_BASE}/v1/bad`, () => {
        return HttpResponse.json(
          { errorCode: ErrorCodes.BAD_REQUEST, message: 'Bad input' },
          { status: 400 },
        )
      }),
      http.get(`${API_BASE}/v1/boom`, () => {
        return HttpResponse.error()
      }),
    )

    await expect(apiClient.get('/v1/bad')).rejects.toMatchObject({
      status: 400,
      errorCode: ErrorCodes.BAD_REQUEST,
      message: 'Bad input',
    })

    await expect(apiClient.get('/v1/boom')).rejects.toMatchObject({
      status: 0,
    })
  })

  it('omits Content-Type on bodyless GET, preserves existing query strings, and handles empty 200/204 responses', async () => {
    let seenContentType: string | null = 'unset'
    let capturedUrl = ''
    server.use(
      http.get(`${API_BASE}/v1/items`, ({ request }) => {
        seenContentType = request.headers.get('Content-Type')
        capturedUrl = request.url
        return new HttpResponse(null, { status: 200 })
      }),
      http.delete(`${API_BASE}/v1/items/1`, () => {
        return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT })
      }),
    )

    const getRes = await apiClient.get('/v1/items?active=true', {
      params: { page: 2 },
    })
    expect(seenContentType).toBeNull()
    expect(capturedUrl).toBe(`${API_BASE}/v1/items?active=true&page=2`)
    expect(getRes).toBeUndefined()

    const delRes = await apiClient.delete('/v1/items/1')
    expect(delRes).toBeUndefined()
  })

  it('emits sessionExpired and throws ApiError when token refresh fails', async () => {
    const listener = vi.fn()
    const unsubscribe = onSessionExpired(listener)
    server.use(
      http.get(`${API_BASE}/v1/me`, () => {
        return HttpResponse.json(
          { errorCode: ErrorCodes.TOKEN_EXPIRED, message: 'Expired' },
          { status: HTTP_STATUS.UNAUTHORIZED },
        )
      }),
      http.post(`${API_BASE}/v1/auth/refresh`, () => {
        return HttpResponse.json(
          { message: 'Refresh invalid' },
          { status: HTTP_STATUS.UNAUTHORIZED },
        )
      }),
    )

    await expect(apiClient.get('/v1/me')).rejects.toBeInstanceOf(ApiError)
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
  })
})

describe('clearAuthCookies', () => {
  it('calls logout with the cookies so the server removes them', async () => {
    let sent = false
    server.use(
      http.post(`${API_BASE}/v1/auth/logout`, () => {
        sent = true
        return HttpResponse.json({ success: true })
      }),
    )

    await clearAuthCookies()

    expect(sent).toBe(true)
  })

  it('does not throw when the call fails', async () => {
    server.use(
      http.post(`${API_BASE}/v1/auth/logout`, () => HttpResponse.error()),
    )

    await expect(clearAuthCookies()).resolves.toBeUndefined()
  })
})
