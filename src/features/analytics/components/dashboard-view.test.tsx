import { PERMISSION } from '@/constants/permission'
import {
  adminPage,
  openAdminPage,
  stubChartSize,
  stubPointerApis,
} from '@/testing/admin-page'
import {
  mockAccountStats,
  mockAttemptStats,
  mockForecastPeriod,
  mockPaymentStats,
} from '@/testing/fixtures/analytics'
import { mockAdminPayments } from '@/testing/fixtures/billing'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { DashboardView } from './dashboard-view'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)

const ALL = [
  PERMISSION.PAYMENT.LIST,
  PERMISSION.ACCOUNT.LIST,
  PERMISSION.ATTEMPT.LIST,
  PERMISSION.FORECAST.LIST,
]

const PATHS = {
  payment: 'payment/stats',
  account: 'account/stats',
  attempt: 'attempt/stats',
  forecast: 'forecast/period-status',
  recent: 'payment/all',
}

let requests: string[] = []

const answer = (path: string, data: object) =>
  server.use(
    http.get(`*/v1/${path}`, ({ request }) => {
      requests.push(request.url.split('/v1/')[1])
      return HttpResponse.json({ success: true, data })
    }),
  )

const fail = (path: string) =>
  server.use(
    http.get(`*/v1/${path}`, () =>
      HttpResponse.json({ success: false }, { status: 500 }),
    ),
  )

const block = (name: string) => within(screen.getByRole('region', { name }))

const retry = (name: string, button = 'Thử lại') =>
  userEvent.click(block(name).getByRole('button', { name: button }))

describe('DashboardView', () => {
  beforeAll(() => {
    stubPointerApis()
    stubChartSize()
  })
  beforeEach(() => {
    openAdminPage(ALL)
    requests = []
    answer(PATHS.payment, mockPaymentStats)
    answer(PATHS.account, mockAccountStats)
    answer(PATHS.attempt, mockAttemptStats)
    answer(PATHS.forecast, mockForecastPeriod)
    answer(PATHS.recent, mockAdminPayments)
  })

  it('[AC3][AC6] shows each number with its change', async () => {
    renderScreen(<DashboardView />)

    expect(await screen.findByText('1.120.000đ')).toBeInTheDocument()
    expect(await screen.findByText('45')).toBeInTheDocument()
    expect(await screen.findByText('320')).toBeInTheDocument()
    expect(block('Doanh thu').getByText('Tăng 12%')).toBeInTheDocument()
    expect(block('Tài khoản mới').getByText('Giảm 10%')).toBeInTheDocument()
    expect(block('Quay lại học').getByText('42%')).toBeInTheDocument()
    expect(block('Quay lại học').getByText('Giảm 3 điểm')).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Người đã luyện' }),
    ).not.toHaveTextContent(/Tăng|Giảm|Như cũ/)
  })

  it('[AC6] says so when nobody could come back', async () => {
    answer(PATHS.attempt, {
      ...mockAttemptStats,
      returnRate: { current: null, previous: null },
    })
    renderScreen(<DashboardView />)

    await screen.findByText('320')
    expect(block('Quay lại học').getByText('Chưa có')).toBeInTheDocument()
  })

  it('[AC1] asks for the period of the address and changes it', async () => {
    openAdminPage(ALL, { days: '30' })
    renderScreen(<DashboardView />)

    await screen.findByText('1.120.000đ')
    await screen.findByText('45')
    expect(requests.filter((url) => url.includes('/stats')).sort()).toEqual([
      'account/stats?days=30',
      'attempt/stats?days=30',
      'payment/stats?days=30',
    ])

    await userEvent.click(
      screen.getByRole('combobox', { name: 'Khoảng thời gian' }),
    )
    await userEvent.click(screen.getByRole('option', { name: '90 ngày qua' }))
    expect(adminPage.setQueryParams).toHaveBeenCalledWith(
      { days: 90 },
      { replace: true },
    )
  })

  it('[AC7] draws the revenue, then the answers with how they were given', async () => {
    renderScreen(<DashboardView />)

    const revenue = within(
      await screen.findByRole('region', { name: 'Doanh thu, nghìn đồng' }),
    )
    expect(await revenue.findByText('1.000')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: 'Số câu đã luyện' }))
    const answers = block('Số câu đã luyện')
    expect(answers.getByText('100')).toBeInTheDocument()
    expect(
      answers.getByText('Luyện tập 80 câu, thi thử 20 câu.'),
    ).toBeInTheDocument()
  })

  it('[AC7] counts the money in the unit that fits the highest day', async () => {
    answer(PATHS.payment, {
      ...mockPaymentStats,
      days: [
        { date: '2026-12-22', amount: 25_350_000 },
        { date: '2026-12-23', amount: 400_000 },
      ],
    })
    renderScreen(<DashboardView />)

    const revenue = within(
      await screen.findByRole('region', { name: 'Doanh thu, triệu đồng' }),
    )
    expect(await revenue.findByText('25,4')).toBeInTheDocument()
    expect(revenue.getByText('0,4')).toBeInTheDocument()
  })

  it('[AC4] says when the chart has no data', async () => {
    answer(PATHS.payment, {
      ...mockPaymentStats,
      days: mockPaymentStats.days.map((day) => ({ ...day, amount: 0 })),
    })
    renderScreen(<DashboardView />)

    expect(
      await screen.findByText('Chưa có số liệu trong những ngày này'),
    ).toBeInTheDocument()
  })

  it('[AC8] lists what waits, with a way to handle it', async () => {
    answer(PATHS.forecast, {
      ...mockForecastPeriod,
      status: 'OUTDATED',
      published: { quarter: 2, year: 2026 },
    })
    renderScreen(<DashboardView />)

    const attention = block('Việc cần xem')
    expect(
      await attention.findByRole('link', {
        name: 'Kiểm tra: 3 giao dịch đang chờ quá lâu',
      }),
    ).toHaveAttribute('href', '/admin/payments?status=pending')
    expect(await attention.findByText('7 lượt chấm bị lỗi')).toBeInTheDocument()
    expect(
      await attention.findByRole('link', {
        name: 'Mở: Quý 3, 2026 chưa xuất bản',
      }),
    ).toHaveAttribute('href', '/admin/forecasts')
  })

  it('[AC8] says when nothing waits', async () => {
    answer(PATHS.payment, { ...mockPaymentStats, overdue: 0 })
    answer(PATHS.attempt, { ...mockAttemptStats, failed: 0 })
    renderScreen(<DashboardView />)

    expect(
      await screen.findByText('Không có việc nào đang chờ bạn.'),
    ).toBeInTheDocument()
  })

  it('[AC4][AC26] keeps the lines it has when one cannot be read', async () => {
    fail(PATHS.forecast)
    renderScreen(<DashboardView />)

    const attention = block('Việc cần xem')
    expect(
      await attention.findByText('Chưa tải được đủ danh sách'),
    ).toBeInTheDocument()
    expect(await attention.findByText('7 lượt chấm bị lỗi')).toBeInTheDocument()

    answer(PATHS.forecast, mockForecastPeriod)
    await retry('Việc cần xem')
    await waitFor(() =>
      expect(attention.queryByText('Chưa tải được đủ danh sách')).toBeNull(),
    )
  })

  it('[AC25] lists the latest payments and opens one of them', async () => {
    renderScreen(<DashboardView />)

    await userEvent.click(
      await screen.findByRole('button', {
        name: `SP${mockAdminPayments[0].orderCode}`,
      }),
    )
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(requests).toContain('payment/all?limit=5')

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('link', { name: 'Xem hết' })).toHaveAttribute(
      'href',
      '/admin/payments',
    )
  })

  it('[AC4] reads only the failed block again', async () => {
    fail(PATHS.account)
    fail(PATHS.recent)
    renderScreen(<DashboardView />)

    expect(await screen.findByText('1.120.000đ')).toBeInTheDocument()
    const recent = block('Giao dịch mới nhất')
    expect(await recent.findByText('Chưa tải được số liệu')).toBeInTheDocument()

    answer(PATHS.recent, mockAdminPayments)
    await retry('Giao dịch mới nhất')
    expect(await recent.findByText('Nguyen An')).toBeInTheDocument()

    answer(PATHS.account, mockAccountStats)
    await retry('Tài khoản mới', 'Chưa tải được, thử lại')
    expect(await screen.findByText('45')).toBeInTheDocument()
  })

  it('[AC5] neither shows nor requests a block without its permission', async () => {
    openAdminPage([PERMISSION.ATTEMPT.LIST])
    renderScreen(<DashboardView />)

    expect(await screen.findByText('320')).toBeInTheDocument()
    expect(screen.getAllByRole('region').map((item) => item.ariaLabel)).toEqual(
      ['Người đã luyện', 'Quay lại học', 'Số câu đã luyện', 'Việc cần xem'],
    )
    expect(screen.queryByRole('tab')).toBeNull()
    expect(new Set(requests)).toEqual(new Set(['attempt/stats?days=7']))
  })

  it('[AC22] welcomes an account that may read none of the numbers', () => {
    openAdminPage([PERMISSION.TOPIC.LIST])
    renderScreen(<DashboardView />)

    expect(
      screen.getByText('Chào mừng bạn đến trang quản trị'),
    ).toBeInTheDocument()
    expect(requests).toEqual([])
  })

  it('[AC18] reads every number again on request', async () => {
    renderScreen(<DashboardView />)

    await screen.findByText(/^Cập nhật lúc/)
    const button = screen.getByRole('button', { name: 'Làm mới số liệu' })
    await waitFor(() => expect(button).toBeEnabled())
    await waitFor(() => expect(requests).toHaveLength(5))
    const before = [...requests].sort()
    requests = []

    await userEvent.click(button)
    await waitFor(() => expect([...requests].sort()).toEqual(before))
  })
})
