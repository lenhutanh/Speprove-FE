import QueryProvider from '@/components/providers/query-provider'
import { ErrorCodes } from '@/constants'
import { emitSessionExpired } from '@/lib/auth-events'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import React from 'react'
import { describe, expect, it } from 'vitest'
import useAuth from './use-auth'

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }
}

describe('[AC5] useAuth', () => {
  it('authenticates from /account/me cookie even when localStorage is empty', async () => {
    localStorage.clear()

    server.use(
      http.get('http://localhost:5000/api/v1/account/me', () => {
        return HttpResponse.json({
          success: true,
          data: { id: 'u1', email: 'user@example.com', fullName: 'Test User' },
        })
      }),
    )

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user?.id).toBe('u1')
    expect(localStorage.getItem('auth-storage')).toBeNull()
  })

  it('treats 401 from /account/me as signed out without retrying', async () => {
    let calls = 0
    server.use(
      http.get('http://localhost:5000/api/v1/account/me', () => {
        calls += 1
        return HttpResponse.json(
          { success: false, message: 'Unauthorized' },
          { status: 401 },
        )
      }),
    )

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBeNull()
    expect(calls).toBe(1)
  })

  it('does not loop /account/me or /auth/refresh when unauthenticated after logout', async () => {
    let meCalls = 0
    let refreshCalls = 0

    server.use(
      http.get('http://localhost:5000/api/v1/account/me', () => {
        meCalls += 1
        return HttpResponse.json(
          {
            success: false,
            message: 'Token expired',
            errorCode: ErrorCodes.TOKEN_EXPIRED,
          },
          { status: 401 },
        )
      }),
      http.post('http://localhost:5000/api/v1/auth/refresh', () => {
        refreshCalls += 1
        return HttpResponse.json(
          {
            success: false,
            message: 'Session expired',
            errorCode: ErrorCodes.SESSION_EXPIRED,
          },
          { status: 401 },
        )
      }),
    )

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryProvider>{children}</QueryProvider>
      ),
    })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    await new Promise((resolve) => setTimeout(resolve, 100))

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBeNull()
    expect(meCalls).toBe(1)
    expect(refreshCalls).toBe(1)
  })

  it('updates user via setUser, clears via clearSession, and handles session expiry when signed in', async () => {
    server.use(
      http.get('http://localhost:5000/api/v1/account/me', () => {
        return HttpResponse.json({
          success: true,
          data: { id: 'u1', email: 'user@example.com', fullName: 'Test User' },
        })
      }),
    )

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryProvider>{children}</QueryProvider>
      ),
    })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    act(() => {
      result.current.setUser({
        id: 'u2',
        email: 'updated@example.com',
        fullName: 'Updated User',
      } as never)
    })
    await waitFor(() => {
      expect(result.current.user?.id).toBe('u2')
    })

    server.use(
      http.get('http://localhost:5000/api/v1/account/me', () => {
        return HttpResponse.json(
          {
            success: false,
            message: 'Session expired',
            errorCode: ErrorCodes.SESSION_EXPIRED,
          },
          { status: 401 },
        )
      }),
    )

    act(() => {
      emitSessionExpired()
    })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(false)
    })

    act(() => {
      result.current.setUser({
        id: 'u3',
        email: 'again@example.com',
        fullName: 'Again',
      } as never)
    })
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    act(() => {
      result.current.clearSession()
    })
    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(false)
    })
  })
})
