import { ErrorCodes, FORECAST_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockAdminForecast } from '@/testing/fixtures/forecast'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastListView } from './forecast-list-view'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(stubPointerApis)

const ALL = Object.values(PERMISSION.FORECAST)
const MENU = 'Tùy chọn của Quý 1, 2027'
const withStatus = (status: keyof typeof FORECAST_STATUS) => ({
  ...mockAdminForecast,
  status: FORECAST_STATUS[status],
})

const requests: Record<string, string>[] = []
const useForecasts = (data = [mockAdminForecast]) =>
  server.use(
    http.get('*/v1/forecast/all', ({ request }) => {
      requests.push(Object.fromEntries(new URL(request.url).searchParams))
      return HttpResponse.json({ success: true, data })
    }),
  )

const chooseFromMenu = async (label: string) => {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: MENU }))
  await user.click(screen.getByRole('menuitem', { name: label }))
  return user
}

describe('ForecastListView', () => {
  beforeEach(() => {
    requests.length = 0
    openAdminPage(ALL)
  })

  it('shows each forecast by its quarter, with what is in it', async () => {
    useForecasts()
    renderScreen(<ForecastListView />)

    const link = await screen.findByRole('link', { name: 'Quý 1, 2027' })
    expect(link).toHaveAttribute(
      'href',
      `/admin/forecasts/${mockAdminForecast.id}`,
    )
    const row = within(link.closest('tr')!)
    expect(row.getByText(mockAdminForecast.name)).toBeInTheDocument()
    expect(row.getByText('2 chủ đề, 1 cue card')).toBeInTheDocument()
    expect(row.getByText('Đã xuất bản')).toBeInTheDocument()
  })

  it('asks the backend for the filters it knows', async () => {
    openAdminPage(ALL, {
      search: ' q1 ',
      status: 'DRAFT',
      year: '2026',
      page: '2',
    })
    useForecasts([])
    const { unmount } = renderScreen(<ForecastListView />)
    await screen.findByText('Không có bộ đề phù hợp')
    expect(requests.at(-1)).toEqual({
      search: 'q1',
      status: 'DRAFT',
      year: '2026',
      page: '2',
      limit: '12',
    })
    unmount()

    openAdminPage(ALL, { status: 'GONE', year: '1200' })
    renderScreen(<ForecastListView />)
    await screen.findByText('Không có bộ đề phù hợp')
    expect(requests.at(-1)).toEqual({ limit: '12' })
  })

  it.each([
    ['DRAFT', ['Sửa thông tin', 'Xuất bản', 'Xóa bản nháp']],
    ['PUBLISHED', ['Sửa thông tin', 'Đưa vào lưu trữ']],
    ['ARCHIVED', ['Sửa thông tin', 'Xuất bản']],
  ] as const)('offers what fits a %s forecast', async (status, labels) => {
    useForecasts([withStatus(status)])
    renderScreen(<ForecastListView />)

    await userEvent.click(await screen.findByRole('button', { name: MENU }))

    expect(
      screen.getAllByRole('menuitem').map((item) => item.textContent),
    ).toEqual(labels)
  })

  it.each([
    ['PUBLISHED', 'Đưa vào lưu trữ', 'Lưu trữ', 'ARCHIVED'],
    ['DRAFT', 'Xuất bản', 'Xuất bản', 'PUBLISHED'],
  ] as const)(
    'changes a %s forecast only after the admin confirms',
    async (from, item, confirmLabel, to) => {
      const sent = vi.fn()
      useForecasts([withStatus(from)])
      server.use(
        http.put('*/v1/forecast/:id/status', async ({ request }) => {
          sent(await request.json())
          return HttpResponse.json({ success: true, data: {} })
        }),
      )
      renderScreen(<ForecastListView />)

      const user = await chooseFromMenu(item)
      expect(sent).not.toHaveBeenCalled()
      await user.click(screen.getByRole('button', { name: confirmLabel }))

      await waitFor(() => expect(sent).toHaveBeenCalledWith({ status: to }))
      expect(toast.success).toHaveBeenCalled()
    },
  )

  it('explains why an empty forecast cannot be published', async () => {
    useForecasts([withStatus('DRAFT')])
    server.use(
      http.put('*/v1/forecast/:id/status', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'The forecast is empty',
            errorCode: ErrorCodes.BUSINESS_RULE_VIOLATION,
          },
          { status: 422 },
        ),
      ),
    )
    renderScreen(<ForecastListView />)

    const user = await chooseFromMenu('Xuất bản')
    await user.click(screen.getByRole('button', { name: 'Xuất bản' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Bộ đề cần ít nhất một câu hỏi thì mới xuất bản được.',
      ),
    )
  })

  it('shows a reader the list only', async () => {
    openAdminPage([PERMISSION.FORECAST.LIST])
    useForecasts()
    renderScreen(<ForecastListView />)

    await screen.findByRole('link', { name: 'Quý 1, 2027' })
    expect(screen.queryByRole('button', { name: MENU })).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Tạo bộ đề' }),
    ).not.toBeInTheDocument()
  })
})
