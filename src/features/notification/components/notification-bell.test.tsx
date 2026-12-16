import { mockNotification } from '@/testing/fixtures/notification'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import NotificationBell from './notification-bell'

const mockUseAuth = vi.fn()
const push = vi.fn()

vi.mock('@/hooks', () => ({ useAuth: () => mockUseAuth() }))

vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
  useRouter: () => ({ push }),
  usePathname: () => '/',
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

let requests: string[]

const serveNotifications = (count: number) =>
  server.use(
    http.get('*/v1/notification/unread-count', () => {
      requests.push('count')
      return HttpResponse.json({ success: true, data: { count } })
    }),
    http.get('*/v1/notification', ({ request }) => {
      requests.push(`list${new URL(request.url).search}`)
      return HttpResponse.json({ success: true, data: [mockNotification] })
    }),
    http.patch('*/v1/notification/:id/read', ({ params }) => {
      requests.push(`read:${String(params.id)}`)
      return HttpResponse.json({ success: true, data: mockNotification })
    }),
  )

describe('NotificationBell', () => {
  beforeEach(() => {
    requests = []
    push.mockClear()
    mockUseAuth.mockReturnValue({ isAuthenticated: true })
  })

  it('[AC1] renders nothing and requests nothing when signed out', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false })
    serveNotifications(3)

    const { container } = render(<NotificationBell />, { wrapper })

    expect(container).toBeEmptyDOMElement()
    expect(requests).toEqual([])
  })

  it('[AC1] caps the badge at 99+', async () => {
    serveNotifications(120)

    render(<NotificationBell />, { wrapper })

    expect(await screen.findByText('99+')).toBeInTheDocument()
  })

  it('[AC2, AC15] requests the list only once the bell is opened', async () => {
    serveNotifications(1)
    render(<NotificationBell />, { wrapper })
    await screen.findByText('1')
    expect(requests).toEqual(['count'])

    await userEvent.click(screen.getByRole('button'))

    expect(await screen.findByText(mockNotification.title)).toBeInTheDocument()
    expect(requests).toEqual(['count', 'list?page=1&limit=5'])
  })

  it('[AC6] marks a payment notification as read and opens the credit log', async () => {
    serveNotifications(1)
    render(<NotificationBell />, { wrapper })
    await userEvent.click(screen.getByRole('button'))

    await userEvent.click(await screen.findByText(mockNotification.title))

    expect(push).toHaveBeenCalledWith('/account?tab=credit-log')
    await waitFor(() => expect(requests).toContain('read:noti-1'))
  })
})
