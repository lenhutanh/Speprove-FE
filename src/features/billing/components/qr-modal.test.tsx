import { SOCKET_EVENTS } from '@/constants'
import { mockPayment } from '@/testing/handlers/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { QRModal } from './qr-modal'

type Listener = (...args: unknown[]) => void

const fakeSocket = vi.hoisted(() => {
  const listeners = new Map<string, Set<Listener>>()
  return {
    on(event: string, fn: Listener) {
      if (!listeners.has(event)) listeners.set(event, new Set())
      listeners.get(event)!.add(fn)
    },
    off(event: string, fn: Listener) {
      listeners.get(event)?.delete(fn)
    },
    emitServer(event: string, ...args: unknown[]) {
      listeners.get(event)?.forEach((fn) => fn(...args))
    },
    clear() {
      listeners.clear()
    },
  }
})

vi.mock('@/components/providers/socket-provider', () => ({
  useSocket: () => ({ socket: fakeSocket, isConnected: true }),
}))

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('QRModal (socket real-time status)', () => {
  beforeEach(() => {
    fakeSocket.clear()
  })

  it('[AC3, AC4] updates immediately when payment:updated arrives for the same paymentId and passes axe', async () => {
    let fetched = false
    server.use(
      http.get('*/v1/payment/:id', () => {
        fetched = true
        return HttpResponse.json({
          success: true,
          message: 'ok',
          data: mockPayment,
        })
      }),
    )

    const onSuccess = vi.fn()
    const onFailed = vi.fn()
    const onClose = vi.fn()

    const { container } = render(
      <QRModal
        open
        onClose={onClose}
        payment={mockPayment}
        onSuccess={onSuccess}
        onFailed={onFailed}
      />,
      { wrapper },
    )

    expect(screen.getByText('dialog_title')).toBeInTheDocument()
    expect(screen.getByText('123456789')).toBeInTheDocument()

    await waitFor(() => {
      expect(fetched).toBe(true)
    })

    // Ignore event for another paymentId
    act(() => {
      fakeSocket.emitServer(SOCKET_EVENTS.PAYMENT_UPDATED, {
        paymentId: 'other-payment',
        status: 'success',
      })
    })
    expect(onSuccess).not.toHaveBeenCalled()

    // Handle event for this paymentId
    act(() => {
      fakeSocket.emitServer(SOCKET_EVENTS.PAYMENT_UPDATED, {
        paymentId: mockPayment.id,
        status: 'success',
      })
    })

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(100)
    })

    const results = await axe(container)
    expect(results.violations).toHaveLength(0)
  })

  it('[AC3] refetches on socket reconnect and closes on canceled/expired', async () => {
    let calls = 0
    server.use(
      http.get('*/v1/payment/:id', () => {
        calls += 1
        return HttpResponse.json({
          success: true,
          message: 'ok',
          data: {
            ...mockPayment,
            status: calls >= 2 ? 'canceled' : 'pending',
          },
        })
      }),
    )

    const onSuccess = vi.fn()
    const onFailed = vi.fn()
    const onClose = vi.fn()

    render(
      <QRModal
        open
        onClose={onClose}
        payment={mockPayment}
        onSuccess={onSuccess}
        onFailed={onFailed}
      />,
      { wrapper },
    )

    await waitFor(() => {
      expect(calls).toBeGreaterThanOrEqual(1)
    })

    act(() => {
      fakeSocket.emitServer('connect')
    })

    await waitFor(() => {
      expect(onFailed).toHaveBeenCalledTimes(1)
      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })
})
