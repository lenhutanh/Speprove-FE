import { ApiError } from '@/lib/api-error'
import { act, render, waitFor } from '@testing-library/react'
import { StrictMode } from 'react'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SocketProvider } from './socket-provider'

const handlers = new Map<string, (...args: unknown[]) => void>()
let capturedAuthFn:
  ((cb: (data: Record<string, unknown>) => void) => void) | null = null
const disconnectMock = vi.fn()

vi.mock('socket.io-client', () => ({
  io: vi.fn((_url: string, options: { auth: typeof capturedAuthFn }) => {
    capturedAuthFn = options.auth
    return {
      on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        handlers.set(event, cb)
      }),
      disconnect: disconnectMock,
    }
  }),
}))

const getTicketMock = vi.fn()
const clearSessionMock = vi.fn()
const navigateMock = vi.fn()
const order: string[] = []
const clearAuthCookiesMock = vi.fn(async () => {
  order.push('cookies')
})

vi.mock('@/lib/api-client', () => ({
  clearAuthCookies: () => clearAuthCookiesMock(),
}))

vi.mock('@/queries', () => ({
  useGenerateSocketTicketMutation: () => ({
    mutateAsync: getTicketMock,
  }),
}))

vi.mock('@/hooks', () => ({
  useAuth: () => ({
    isAuthenticated: true,
    clearSession: clearSessionMock,
  }),
  useNavigate: () => (path: string, opts?: unknown) => navigateMock(path, opts),
}))

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
  },
}))

describe('[AC13] SocketProvider', () => {
  beforeEach(() => {
    handlers.clear()
    capturedAuthFn = null
    disconnectMock.mockClear()
    getTicketMock.mockReset()
    clearSessionMock.mockClear()
    navigateMock.mockClear()
    clearAuthCookiesMock.mockClear()
    order.length = 0
  })

  it('requests a fresh ticket on every connection and reconnection', async () => {
    getTicketMock
      .mockResolvedValueOnce({ data: { ticket: 'ticket-1' } })
      .mockResolvedValueOnce({ data: { ticket: 'ticket-2' } })

    render(
      <SocketProvider>
        <div>child</div>
      </SocketProvider>,
    )

    expect(typeof capturedAuthFn).toBe('function')

    const firstCb = vi.fn()
    capturedAuthFn?.(firstCb)
    await waitFor(() => {
      expect(firstCb).toHaveBeenCalledWith({ ticket: 'ticket-1' })
    })

    act(() => {
      handlers.get('disconnect')?.()
    })

    const reconnectCb = vi.fn()
    capturedAuthFn?.(reconnectCb)
    await waitFor(() => {
      expect(reconnectCb).toHaveBeenCalledWith({ ticket: 'ticket-2' })
    })

    expect(getTicketMock).toHaveBeenCalledTimes(2)
  })

  it('disconnects the first socket cleanly when mounted under React.StrictMode', async () => {
    render(
      <StrictMode>
        <SocketProvider>
          <div>strict</div>
        </SocketProvider>
      </StrictMode>,
    )

    await act(async () => {})

    expect(disconnectMock).toHaveBeenCalledTimes(1)
  })

  it('disconnects the socket when ticket generation fails with 401', async () => {
    getTicketMock.mockRejectedValueOnce(
      new ApiError(401, { message: 'Unauthorized' }),
    )

    render(
      <SocketProvider>
        <div>child</div>
      </SocketProvider>,
    )

    const authCb = vi.fn()
    capturedAuthFn?.(authCb)

    await waitFor(() => {
      expect(disconnectMock).toHaveBeenCalledTimes(1)
      expect(authCb).toHaveBeenCalledWith({})
    })
  })

  it('disconnects, clears session and redirects to login on auth:session-revoked', async () => {
    render(
      <SocketProvider>
        <div>child</div>
      </SocketProvider>,
    )

    act(() => {
      handlers.get('auth:session-revoked')?.({ reason: 'ACCOUNT_LOCKED' })
    })

    expect(disconnectMock).toHaveBeenCalledTimes(1)
    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith('/login', { replace: true }),
    )
    expect(clearAuthCookiesMock).toHaveBeenCalledTimes(1)
    expect(clearSessionMock).toHaveBeenCalledTimes(1)
    expect(toast.error).toHaveBeenCalledWith(
      expect.stringContaining('đã bị khóa'),
    )
    expect(clearAuthCookiesMock.mock.invocationCallOrder[0]).toBeLessThan(
      navigateMock.mock.invocationCallOrder[0],
    )
  })

  it('does not reconnect socket when useNavigate returns a new function on re-render', async () => {
    const { io } = await import('socket.io-client')
    const ioMock = vi.mocked(io)
    ioMock.mockClear()

    render(
      <SocketProvider>
        <div>child</div>
      </SocketProvider>,
    )

    await act(async () => {})

    expect(ioMock).toHaveBeenCalledTimes(1)
    expect(disconnectMock).not.toHaveBeenCalled()
  })
})
