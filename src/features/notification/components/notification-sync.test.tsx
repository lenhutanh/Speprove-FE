import { SOCKET_EVENTS } from '@/constants'
import { notificationKeys } from '@/features/notification/notification.query'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render } from '@testing-library/react'
import { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import NotificationSync from './notification-sync'

type Listener = () => void

const { socket, registerDevice, auth } = vi.hoisted(() => {
  const emitter = () => {
    const listeners = new Map<string, Listener[]>()
    return {
      listeners,
      on(event: string, fn: Listener) {
        listeners.set(event, [...(listeners.get(event) ?? []), fn])
      },
      off(event: string, fn: Listener) {
        listeners.set(
          event,
          (listeners.get(event) ?? []).filter((item) => item !== fn),
        )
      },
    }
  }
  return {
    socket: { ...emitter(), io: emitter() },
    registerDevice: vi.fn(),
    auth: { isAuthenticated: true },
  }
})

vi.mock('@/components/providers/socket-provider', () => ({
  useSocket: () => ({ socket, isConnected: true }),
}))
vi.mock('@/hooks', () => ({ useAuth: () => ({ ...auth }) }))
vi.mock('@/features/notification/push.client', () => ({ registerDevice }))

const queryClient = new QueryClient()
const invalidate = vi.spyOn(queryClient, 'invalidateQueries')

function wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

const count = () => [
  socket.listeners.get(SOCKET_EVENTS.NOTIFICATION_NEW)?.length ?? 0,
  socket.io.listeners.get('reconnect')?.length ?? 0,
]

describe('NotificationSync', () => {
  beforeEach(() => {
    registerDevice.mockClear()
    invalidate.mockClear()
    auth.isAuthenticated = true
  })

  it('[AC16] adds one listener of each kind and removes them on unmount', () => {
    const view = render(<NotificationSync />, { wrapper })
    view.rerender(<NotificationSync />)
    expect(count()).toEqual([1, 1])

    view.unmount()

    expect(count()).toEqual([0, 0])
  })

  it('[AC3] refreshes on a new notification and on reconnect', () => {
    const view = render(<NotificationSync />, { wrapper })

    act(() => {
      socket.listeners.get(SOCKET_EVENTS.NOTIFICATION_NEW)![0]()
      socket.io.listeners.get('reconnect')![0]()
    })

    expect(invalidate).toHaveBeenCalledTimes(2)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: notificationKeys.all })
    view.unmount()
  })

  it('[AC16] registers once when Strict Mode runs the effect twice', () => {
    const view = render(<NotificationSync />, {
      wrapper,
      reactStrictMode: true,
    })

    expect(registerDevice).toHaveBeenCalledTimes(1)
    view.unmount()
  })

  it('[AC9, AC16] registers once per sign-in', () => {
    const view = render(<NotificationSync />, { wrapper })
    view.rerender(<NotificationSync />)
    expect(registerDevice).toHaveBeenCalledTimes(1)

    auth.isAuthenticated = false
    view.rerender(<NotificationSync />)
    auth.isAuthenticated = true
    view.rerender(<NotificationSync />)

    expect(registerDevice).toHaveBeenCalledTimes(2)
    view.unmount()
  })
})
