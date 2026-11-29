import { ErrorCodes } from '@/constants'
import { ApiError } from '@/lib/api-error'
import { onSessionExpired } from '@/lib/auth-events'
import { server } from '@/testing/server'
import { ApiConfig } from '@/types/api.type'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { http as httpClient } from './http.util'

const itemEndpoint: ApiConfig = {
  baseUrl: 'http://localhost:5000/api/v1/items/:id/copy/:id',
  method: 'GET',
}

describe('[AC9, AC14] http.util', () => {
  it('encodes path params, replaces every :key, and merges headers', async () => {
    let contentType: string | null = null
    let customHeader: string | null = null

    server.use(
      http.get(
        'http://localhost:5000/api/v1/items/a%2Fb/copy/a%2Fb',
        ({ request }) => {
          contentType = request.headers.get('Content-Type')
          customHeader = request.headers.get('X-Custom')
          return HttpResponse.json({ success: true, data: { id: 'a/b' } })
        },
      ),
    )

    const res = await httpClient.get<{
      success: boolean
      data: { id: string }
    }>(itemEndpoint, {
      pathParams: { id: 'a/b' },
      options: { headers: { 'X-Custom': 'yes' } },
    })

    expect(res).toEqual({ success: true, data: { id: 'a/b' } })
    expect(contentType).toBe('application/json')
    expect(customHeader).toBe('yes')
  })

  it('throws ApiError on 4xx and 5xx responses', async () => {
    server.use(
      http.get('http://localhost:5000/api/v1/items/bad/copy/bad', () => {
        return HttpResponse.json(
          {
            success: false,
            errorCode: 'REQ_002',
            message: 'Bad request',
            errors: { name: 'Required' },
          },
          { status: 400 },
        )
      }),
      http.get('http://localhost:5000/api/v1/items/err/copy/err', () => {
        return HttpResponse.json({ message: 'Server error' }, { status: 500 })
      }),
    )

    await expect(
      httpClient.get(itemEndpoint, { pathParams: { id: 'bad' } }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      errorCode: 'REQ_002',
      message: 'Bad request',
      errors: { name: 'Required' },
    })

    await expect(
      httpClient.get(itemEndpoint, { pathParams: { id: 'err' } }),
    ).rejects.toBeInstanceOf(ApiError)
  })

  it('throws ApiError on network failure', async () => {
    server.use(
      http.get('http://localhost:5000/api/v1/items/net/copy/net', () => {
        return HttpResponse.error()
      }),
    )

    await expect(
      httpClient.get(itemEndpoint, { pathParams: { id: 'net' } }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
    })
  })

  it('emits session expired on SESSION_EXPIRED without importing store', async () => {
    const listener = vi.fn()
    const unsubscribe = onSessionExpired(listener)

    server.use(
      http.get('http://localhost:5000/api/v1/items/exp/copy/exp', () => {
        return HttpResponse.json(
          { errorCode: ErrorCodes.SESSION_EXPIRED, message: 'Expired' },
          { status: 401 },
        )
      }),
    )

    await expect(
      httpClient.get(itemEndpoint, { pathParams: { id: 'exp' } }),
    ).rejects.toBeInstanceOf(ApiError)

    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
  })

  it('refreshes token and retries once on TOKEN_EXPIRED, or throws when refresh fails', async () => {
    let attempts = 0
    server.use(
      http.get('http://localhost:5000/api/v1/items/ref/copy/ref', () => {
        attempts += 1
        if (attempts === 1) {
          return HttpResponse.json(
            { errorCode: ErrorCodes.TOKEN_EXPIRED, message: 'Token expired' },
            { status: 401 },
          )
        }
        return HttpResponse.json({ success: true, data: { ok: true } })
      }),
      http.post('http://localhost:5000/api/v1/auth/refresh', () => {
        return HttpResponse.json({ success: true })
      }),
    )

    const ok = await httpClient.get<{
      success: boolean
      data: { ok: boolean }
    }>(itemEndpoint, { pathParams: { id: 'ref' } })
    expect(ok.data.ok).toBe(true)
    expect(attempts).toBe(2)

    const listener = vi.fn()
    const unsubscribe = onSessionExpired(listener)
    server.use(
      http.get('http://localhost:5000/api/v1/items/fail/copy/fail', () => {
        return HttpResponse.json(
          { errorCode: ErrorCodes.TOKEN_EXPIRED, message: 'Token expired' },
          { status: 401 },
        )
      }),
      http.post('http://localhost:5000/api/v1/auth/refresh', () => {
        return HttpResponse.json(
          { message: 'Refresh invalid' },
          { status: 401 },
        )
      }),
    )

    await expect(
      httpClient.get(itemEndpoint, { pathParams: { id: 'fail' } }),
    ).rejects.toBeInstanceOf(ApiError)
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
  })
})
