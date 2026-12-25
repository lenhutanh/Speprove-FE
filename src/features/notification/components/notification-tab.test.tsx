import { mockActivePath } from '@/testing/fixtures/learning-path'
import { mockNotification } from '@/testing/fixtures/notification'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import NotificationTab from './notification-tab'

const setParams = vi.fn()
let params: { unread?: 'true'; page?: string }

vi.mock('@/hooks', () => ({
  useValidatedSearchParams: () => ({ params, setParams }),
}))

vi.mock('@/i18n/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

vi.mock('@/components/shared/pagination', () => ({
  AppPagination: () => null,
}))

const push = vi.hoisted(() => ({
  registerDevice: vi.fn(),
  unregisterDevice: vi.fn(),
  getPushState: vi.fn(() => 'unsupported'),
}))
vi.mock('@/features/notification/push.client', () => push)

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

let listQueries: string[]

const serve = (items: unknown[], totalPages = 1) =>
  server.use(
    http.get('*/v1/learning-path/me', () =>
      HttpResponse.json({ success: true, data: { reminder: null } }),
    ),
    http.get('*/v1/notification/unread-count', () =>
      HttpResponse.json({ success: true, data: { count: items.length } }),
    ),
    http.get('*/v1/notification', ({ request }) => {
      listQueries.push(new URL(request.url).search)
      return HttpResponse.json({
        success: true,
        data: items,
        meta: { page: 1, limit: 10, total: items.length, totalPages },
      })
    }),
  )

describe('NotificationTab', () => {
  beforeEach(() => {
    params = {}
    listQueries = []
    setParams.mockClear()
  })

  it('[AC4] lists notifications and switches to the unread filter', async () => {
    serve([mockNotification])
    render(<NotificationTab />, { wrapper })
    expect(await screen.findByText(mockNotification.title)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: 'Chưa đọc' }))

    expect(setParams).toHaveBeenCalledWith({ unread: 'true' })
  })

  it('[AC4] asks only for unread items under that filter', async () => {
    params = { unread: 'true' }
    serve([])

    render(<NotificationTab />, { wrapper })

    expect(
      await screen.findByText('Bạn đã đọc hết thông báo'),
    ).toBeInTheDocument()
    expect(listQueries).toEqual(['?page=1&limit=10&unreadOnly=true'])
  })

  it('[AC4] offers a retry when the list fails', async () => {
    serve([])
    server.use(
      http.get('*/v1/notification/unread-count', () =>
        HttpResponse.json({ success: true, data: { count: 0 } }),
      ),
      http.get('*/v1/notification', () =>
        HttpResponse.json({ success: false }, { status: 400 }),
      ),
    )

    render(<NotificationTab />, { wrapper })

    expect(
      await screen.findByRole('button', { name: 'Thử lại' }),
    ).toBeInTheDocument()
  })

  it('[AC4] moves to the last page when the current one is past the end', async () => {
    params = { page: '3' }
    serve([], 2)

    render(<NotificationTab />, { wrapper })

    await waitFor(() => expect(setParams).toHaveBeenCalledWith({ page: '2' }))
  })

  it('[AC25] turns messages for a closed page on and off', async () => {
    serve([])
    push.getPushState.mockReturnValue('default')
    vi.stubGlobal('Notification', { requestPermission: async () => 'granted' })
    render(<NotificationTab />, { wrapper })

    const setting = screen.getByRole('checkbox', {
      name: 'Báo cả khi mình không mở trang',
    })
    expect(setting).not.toBeChecked()
    await userEvent.click(setting)
    expect(setting).toBeChecked()
    expect(push.registerDevice).toHaveBeenCalledTimes(1)

    await userEvent.click(setting)
    expect(setting).not.toBeChecked()
    expect(push.unregisterDevice).toHaveBeenCalledTimes(1)
  })

  it('[AC25] says what to do when the browser blocks messages', () => {
    serve([])
    push.getPushState.mockReturnValue('denied')
    render(<NotificationTab />, { wrapper })

    expect(screen.getByRole('checkbox')).toBeDisabled()
    expect(screen.getByText(/Trình duyệt đang chặn/)).toBeInTheDocument()
  })

  it('[learning-path-v2 AC58] says that reminders stay in the bell until push is on', async () => {
    serve([])
    server.use(
      http.get('*/v1/learning-path/me', () =>
        HttpResponse.json({ success: true, data: mockActivePath }),
      ),
    )
    push.getPushState.mockReturnValue('default')
    vi.stubGlobal('Notification', { requestPermission: async () => 'granted' })
    render(<NotificationTab />, { wrapper })

    expect(await screen.findByText(/chỉ hiện ở chuông/)).toBeInTheDocument()
    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Báo cả khi mình không mở trang' }),
    )
    expect(screen.queryByText(/chỉ hiện ở chuông/)).toBeNull()
  })
})
