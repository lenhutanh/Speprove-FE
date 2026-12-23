import { TooltipProvider } from '@/components/ui/tooltip'
import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import {
  mockAccountStats,
  mockAttemptStats,
  mockForecastPeriod,
  mockPaymentStats,
} from '@/testing/fixtures/analytics'
import { mockAdminPayments } from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import type { ComponentProps } from 'react'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { DashboardView } from './dashboard-view'

const permissions = new Set<string>()
let urlParams: Record<string, string> = {}
const setQueryParams = vi.fn()
let requests: URL[] = []
let recentRequests: URL[] = []
let forecastReads = 0

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (permission: string) => permissions.has(permission),
  }),
  useQueryParams: () => ({
    paramsObj: urlParams,
    setQueryParams,
    createQueryString: () => '',
  }),
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  Link: (props: ComponentProps<'a'>) => <a {...props} />,
}))

const ANSWERS = {
  payment: mockPaymentStats,
  account: mockAccountStats,
  attempt: mockAttemptStats,
}

const answer = (name: keyof typeof ANSWERS, data: object = ANSWERS[name]) =>
  server.use(
    http.get(`*/v1/${name}/stats`, ({ request }) => {
      requests.push(new URL(request.url))
      return HttpResponse.json({ success: true, data })
    }),
  )

const fail = (name: keyof typeof ANSWERS) =>
  server.use(
    http.get(`*/v1/${name}/stats`, () =>
      HttpResponse.json({ success: false }, { status: 500 }),
    ),
  )

const answerForecast = (data: object = mockForecastPeriod) =>
  server.use(
    http.get('*/v1/forecast/period-status', () => {
      forecastReads += 1
      return HttpResponse.json({ success: true, data })
    }),
  )

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <DashboardView />
        </TooltipProvider>
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

const cardOf = (label: string) =>
  within(
    screen
      .getAllByText(label)
      .map((item) => item.closest<HTMLElement>('[data-slot=card]'))
      .find((card) => card !== null)!,
  )

describe('DashboardView', () => {
  beforeAll(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 800, 250),
    )
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
  })
  beforeEach(() => {
    vi.clearAllMocks()
    urlParams = {}
    requests = []
    recentRequests = []
    forecastReads = 0
    permissions.clear()
    permissions.add(PERMISSION.PAYMENT.LIST)
    permissions.add(PERMISSION.ACCOUNT.LIST)
    permissions.add(PERMISSION.ATTEMPT.LIST)
    permissions.add(PERMISSION.FORECAST.LIST)
    answer('payment')
    answer('account')
    answer('attempt')
    answerForecast()
    server.use(
      http.get('*/v1/payment/all', ({ request }) => {
        recentRequests.push(new URL(request.url))
        return HttpResponse.json({ success: true, data: mockAdminPayments })
      }),
    )
  })

  it('[AC3][AC6] shows each number with its change', async () => {
    renderView()

    expect(await screen.findByText('1.120.000đ')).toBeInTheDocument()
    expect(await screen.findByText('45')).toBeInTheDocument()
    expect(await screen.findByText('320')).toBeInTheDocument()
    expect(cardOf('Doanh thu').getByText('+12%')).toBeInTheDocument()
    expect(cardOf('Tài khoản mới').getByText('-10%')).toBeInTheDocument()
    expect(cardOf('Người học').queryByRole('button')).not.toBeInTheDocument()
    expect(cardOf('Tỷ lệ quay lại').getByText('42%')).toBeInTheDocument()
    expect(cardOf('Tỷ lệ quay lại').getByText('-3 điểm')).toBeInTheDocument()
  })

  it('[AC6] shows a dash when nobody could come back', async () => {
    answer('attempt', {
      ...mockAttemptStats,
      returnRate: { current: null, previous: null },
    })
    renderView()

    await screen.findByText('320')
    expect(cardOf('Tỷ lệ quay lại').getByText('-')).toBeInTheDocument()
  })

  it('[AC1] asks for the period of the address and changes it', async () => {
    urlParams = { days: '7' }
    renderView()

    await screen.findByText('1.120.000đ')
    expect(requests).toHaveLength(3)
    expect(requests.map((url) => url.searchParams.get('days'))).toEqual([
      '7',
      '7',
      '7',
    ])

    await userEvent.click(screen.getByRole('radio', { name: '90 ngày' }))
    expect(setQueryParams).toHaveBeenCalledWith({ days: 90 }, { replace: true })
  })

  it('[AC7] switches the chart between revenue and answers', async () => {
    renderView()
    await screen.findByText('1.120.000đ')

    expect(screen.queryByText('Luyện tập')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Lượt trả lời' }))

    expect(await screen.findByText('Luyện tập')).toBeInTheDocument()
    expect(screen.getByText('Thi thử')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('radio', { name: 'Doanh thu' }))
    expect(screen.queryByText('Luyện tập')).not.toBeInTheDocument()
  })

  it('[AC4] says when the chart has no data', async () => {
    answer('payment', {
      ...mockPaymentStats,
      days: mockPaymentStats.days.map((day) => ({ ...day, amount: 0 })),
    })
    renderView()

    expect(
      await screen.findByText('Chưa có dữ liệu trong kỳ này'),
    ).toBeInTheDocument()
  })

  it('[AC8] links the overdue payments to the pending ones', async () => {
    renderView()
    await screen.findByText('320')

    const attention = cardOf('Cần chú ý')
    expect(await attention.findByText('3')).toBeInTheDocument()
    expect(attention.getByText('7')).toBeInTheDocument()
    expect(
      attention.getByRole('link', { name: 'Giao dịch treo' }),
    ).toHaveAttribute('href', '/admin/payments?status=pending')
  })

  it('[AC8] keeps every line when there is nothing to handle', async () => {
    answer('payment', { ...mockPaymentStats, overdue: 0 })
    answer('attempt', { ...mockAttemptStats, failed: 0 })
    renderView()

    const attention = cardOf('Cần chú ý')
    await waitFor(() => expect(attention.getAllByText('0')).toHaveLength(2))
    expect(attention.getByText('Giao dịch treo')).toBeInTheDocument()
    expect(attention.getByText('Lượt chấm lỗi')).toBeInTheDocument()
    expect(await attention.findByText('Đang mở')).toBeInTheDocument()
    expect(
      attention.getByRole('link', { name: 'Forecast Quý 3/2026' }),
    ).toHaveAttribute('href', '/admin/forecasts')
  })

  it.each([
    [
      { status: 'OUTDATED', published: { quarter: 2, year: 2026 } },
      'Forecast Quý 3/2026',
      'Người học đang dùng đề Quý 2/2026',
      'Chưa đăng',
    ],
    [
      { status: 'MISSING', published: null },
      'Forecast Quý 3/2026',
      'Chưa có đề nào đang mở, người học không tạo được bài thi thử',
      'Chưa đăng',
    ],
    [
      { status: 'CURRENT', published: { quarter: 1, year: 2027 } },
      'Forecast Quý 1/2027',
      'Đề người học đang dùng',
      'Đang mở',
    ],
  ])('[AC26] tells the forecast: %o', async (period, label, hint, state) => {
    answerForecast({ ...mockForecastPeriod, ...period })
    renderView()

    expect(await screen.findByText(state)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
    expect(screen.getByText(hint)).toBeInTheDocument()
  })

  it('[AC4][AC26] reads only the failed line again', async () => {
    server.use(
      http.get('*/v1/forecast/period-status', () =>
        HttpResponse.json({ success: false }, { status: 500 }),
      ),
    )
    renderView()

    const attention = cardOf('Cần chú ý')
    expect(
      await attention.findByText('Không tải được số liệu'),
    ).toBeInTheDocument()
    expect(await attention.findByText('7')).toBeInTheDocument()

    answerForecast()
    await userEvent.click(attention.getByRole('button', { name: 'Thử lại' }))
    expect(await attention.findByText('Đang mở')).toBeInTheDocument()
  })

  it('[AC25] lists the latest payments and opens one of them', async () => {
    renderView()

    await userEvent.click(
      await screen.findByText(String(mockAdminPayments[0].orderCode)),
    )

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(recentRequests[0].searchParams.get('limit')).toBe('5')
    expect(
      screen.getByRole('link', { name: 'Xem tất cả', hidden: true }),
    ).toHaveAttribute('href', '/admin/payments')

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('[AC4][AC25] reads the latest payments again after an error', async () => {
    server.use(
      http.get(
        '*/v1/payment/all',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderView()

    const error = await screen.findByText('Không tải được giao dịch')
    await userEvent.click(
      within(error.parentElement!).getByRole('button', { name: 'Thử lại' }),
    )
    expect(
      await screen.findByText(String(mockAdminPayments[0].orderCode)),
    ).toBeInTheDocument()
  })

  it('[AC4] reads the chart again after an error', async () => {
    fail('payment')
    renderView()

    const error = await waitFor(() =>
      cardOf('Theo ngày, 30 ngày gần nhất').getByText('Không tải được số liệu'),
    )
    answer('payment')
    await userEvent.click(
      within(error.parentElement!).getByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('1.120.000đ')).toBeInTheDocument()
  })

  it('[AC4] keeps the other blocks when one fails, and reads it again', async () => {
    fail('account')
    renderView()

    const error = await screen.findByText('Không tải được Tài khoản mới')
    expect(await screen.findByText('1.120.000đ')).toBeInTheDocument()

    answer('account')
    await userEvent.click(
      within(error.parentElement!).getByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('45')).toBeInTheDocument()
  })

  it('[AC5] neither shows nor requests a block without its permission', async () => {
    permissions.delete(PERMISSION.PAYMENT.LIST)
    permissions.delete(PERMISSION.ACCOUNT.LIST)
    permissions.delete(PERMISSION.FORECAST.LIST)
    renderView()

    expect(await screen.findByText('320')).toBeInTheDocument()
    expect(await screen.findByText('Luyện tập')).toBeInTheDocument()
    expect(screen.queryByText('Doanh thu')).not.toBeInTheDocument()
    expect(screen.queryByText('Tài khoản mới')).not.toBeInTheDocument()
    expect(screen.queryByText('Giao dịch treo')).not.toBeInTheDocument()
    expect(screen.queryByText('Giao dịch gần đây')).not.toBeInTheDocument()
    expect(recentRequests).toHaveLength(0)
    expect(forecastReads).toBe(0)
    expect(requests.map((url) => url.pathname)).toEqual([
      expect.stringMatching(/attempt\/stats$/),
    ])
  })

  it('[AC22] welcomes an admin without any of the permissions', () => {
    permissions.clear()
    renderView()

    expect(
      screen.getByText('Chào mừng bạn đến trang quản trị'),
    ).toBeInTheDocument()
    expect(requests).toHaveLength(0)
  })

  it('[AC18] reads every number again on request', async () => {
    renderView()
    await screen.findByText('1.120.000đ')
    await screen.findByText(/^Cập nhật/)
    const button = screen.getByRole('button', { name: 'Làm mới' })
    await waitFor(() => expect(button).toBeEnabled())

    await userEvent.click(button)

    await waitFor(() => expect(requests).toHaveLength(6))
    await waitFor(() => expect(recentRequests).toHaveLength(2))
    await waitFor(() => expect(forecastReads).toBe(2))
  })
})
