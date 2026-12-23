import { PERMISSION } from '@/constants/permission'
import {
  MOCK_FORECAST_Q2_ID,
  mockContentStats,
  mockLearnerOverview,
  mockMockTestStats,
} from '@/testing/fixtures/analytics'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ComponentProps } from 'react'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AnalyticsView } from './analytics-view'

const permissions = new Set<string>()
let urlParams: Record<string, string> = {}
const setQueryParams = vi.fn()
let requests: URL[] = []

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (codes: string[]) => codes.every((code) => permissions.has(code)),
  }),
  useQueryParams: () => ({ paramsObj: urlParams, setQueryParams }),
}))
vi.mock('@/i18n/navigation', () => ({
  Link: (props: ComponentProps<'a'>) => <a {...props} />,
}))

const PATHS = {
  overview: '*/v1/attempt/stats/overview',
  content: '*/v1/attempt/stats/content',
  mockTest: '*/v1/mock-test/stats',
}

const answer = (path: string, data: object) =>
  server.use(
    http.get(path, ({ request }) => {
      requests.push(new URL(request.url))
      return HttpResponse.json({ success: true, data })
    }),
  )

const fail = (path: string) =>
  server.use(
    http.get(path, () =>
      HttpResponse.json({ success: false }, { status: 500 }),
    ),
  )

const renderView = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <AnalyticsView />
    </QueryClientProvider>,
  )

const cardOf = (title: string | RegExp) =>
  within(screen.getByText(title).closest<HTMLElement>('[data-slot=card]')!)

const rowsOf = (title: string) =>
  cardOf(title)
    .getAllByRole('listitem')
    .map((row) => row.textContent)

describe('AnalyticsView', () => {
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
    permissions.clear()
    permissions.add(PERMISSION.TOPIC.VIEW)
    permissions.add(PERMISSION.QUESTION.VIEW)
    permissions.add(PERMISSION.QUESTION.LIST)
    answer(PATHS.overview, mockLearnerOverview)
    answer(PATHS.content, mockContentStats)
    answer(PATHS.mockTest, mockMockTestStats)
  })

  it('[AC13][AC14][AC15] shows levels with average diff, mock test results and forecast criteria vs previous quarter', async () => {
    renderView()

    expect(
      await screen.findByText(
        'TB 5.6 (+0.3 so với Q2/2026) · 200 người học có điểm',
      ),
    ).toBeInTheDocument()

    const mockCard = cardOf('Kết quả thi thử')
    const cells = (label: string) =>
      within(mockCard.getByText(label).closest('tr')!)
        .getAllByRole('cell')
        .map((cell) => cell.textContent)
    expect(cells('Full Test')).toEqual(['Full Test', '31', '75%', '20%', '5%'])
    expect(cells('Part 1')).toEqual(['Part 1', '0', '-', '-', '-'])

    const criteriaCard = cardOf('4 tiêu chí chấm điểm · Quý 3/2026')
    expect(
      criteriaCard.getByText(
        'Điểm trung bình toàn forecast, so với Quý 2/2026',
      ),
    ).toBeInTheDocument()
    expect(criteriaCard.getByText('5.8')).toBeInTheDocument()
    expect(criteriaCard.getByText('+0.2')).toBeInTheDocument()
    expect(criteriaCard.getByText('Thấp nhất')).toBeInTheDocument()
    expect(criteriaCard.getByText('5.1')).toBeInTheDocument()
    expect(criteriaCard.getByText('-0.3')).toBeInTheDocument()
    expect(criteriaCard.getByText('-')).toBeInTheDocument()
  })

  it('[AC11][AC12] shows lowest, most used and least used cards with coverage and weakest criterion', async () => {
    renderView()

    expect(await screen.findByText('Hometown')).toBeInTheDocument()
    expect(
      screen.getByText('So với trung bình Part 1: 5.6'),
    ).toBeInTheDocument()
    expect(rowsOf('Chủ đề điểm thấp nhất')).toEqual([
      '1Robots15 lượt chấm · Yếu nhất: Từ vựng 3.9-1.44.3',
    ])
    expect(rowsOf('Chủ đề luyện nhiều nhất')).toEqual([
      '1Hometown320lượt luyện',
      '2Nội dung đã xóa80lượt luyện',
    ])
    expect(
      screen.getByText('Quý 3/2026: 18/25 chủ đề đã luyện'),
    ).toBeInTheDocument()
    expect(rowsOf('Chủ đề luyện ít nhất')).toEqual(['1MuseumsChưa có lượt'])
  })

  it('[AC16] opens a topic, or a cue card, only with the permission', async () => {
    const { unmount } = renderView()
    expect(
      await screen.findByRole('link', { name: /Hometown/ }),
    ).toHaveAttribute('href', '/admin/topics/hometown')
    unmount()

    urlParams = { part: '3' }
    const cueCards = renderView()
    expect(
      await screen.findByRole('link', { name: /Hometown/ }),
    ).toHaveAttribute('href', '/admin/questions/hometown')
    expect(screen.getByText('Cue card điểm thấp nhất')).toBeInTheDocument()
    expect(screen.getByText('Cue card luyện nhiều nhất')).toBeInTheDocument()
    expect(screen.getByText('Cue card luyện ít nhất')).toBeInTheDocument()
    cueCards.unmount()

    permissions.delete(PERMISSION.QUESTION.LIST)
    renderView()
    expect(await screen.findByText('Hometown')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('[AC9] reads the forecast and part from the address and updates part on click', async () => {
    urlParams = { forecast: MOCK_FORECAST_Q2_ID, part: '2' }
    renderView()

    await screen.findByText('Full Test')
    await screen.findByText('Robots')
    expect(
      requests.map((url) => url.pathname.split('/v1/')[1] + url.search).sort(),
    ).toEqual([
      `attempt/stats/content?forecastId=${MOCK_FORECAST_Q2_ID}&part=2`,
      `attempt/stats/overview?forecastId=${MOCK_FORECAST_Q2_ID}`,
      `mock-test/stats?forecastId=${MOCK_FORECAST_Q2_ID}`,
    ])

    await userEvent.click(screen.getByRole('radio', { name: 'Part 3' }))
    expect(setQueryParams).toHaveBeenLastCalledWith(
      { part: 3 },
      { replace: true },
    )
  })

  it('[AC4] says why each block is empty', async () => {
    const emptyBand = { current: null, previous: null }
    answer(PATHS.overview, {
      forecasts: [],
      forecast: null,
      previous: null,
      levels: mockLearnerOverview.levels.map((row) => ({
        ...row,
        learners: 0,
      })),
      average: emptyBand,
      criteria: {
        fluency: emptyBand,
        pronunciation: emptyBand,
        lexical: emptyBand,
        grammar: emptyBand,
      },
    })
    answer(PATHS.mockTest, [
      { type: 'mock_p1', tests: 0, completed: 0, abandoned: 0, failed: 0 },
    ])
    answer(PATHS.content, {
      coverage: null,
      mostUsed: [],
      leastUsed: [],
      lowest: [],
      average: null,
    })
    renderView()

    expect(
      await screen.findAllByText(
        'Chưa có lượt nào được chấm trong forecast này',
      ),
    ).toHaveLength(2)
    expect(
      screen.getByText('Chưa có bài thi thử nào trong forecast này'),
    ).toBeInTheDocument()
    expect(screen.getByText(/cần ít nhất 10 lượt chấm/)).toBeInTheDocument()
    expect(
      screen.getByText('Chưa có lượt luyện nào cho part này trong forecast'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Forecast này chưa có nội dung cho part đang chọn'),
    ).toBeInTheDocument()
  })

  it('[AC4][AC18] keeps the other blocks when one fails, and reads it again', async () => {
    fail(PATHS.overview)
    renderView()

    expect(await screen.findByText('Hometown')).toBeInTheDocument()
    const block = cardOf('Trình độ người học')
    expect(await block.findByText('Không tải được số liệu')).toBeInTheDocument()

    answer(PATHS.overview, mockLearnerOverview)
    await userEvent.click(block.getByRole('button', { name: 'Thử lại' }))
    expect(
      await screen.findByText(
        'TB 5.6 (+0.3 so với Q2/2026) · 200 người học có điểm',
      ),
    ).toBeInTheDocument()

    const before = requests.length
    await userEvent.click(screen.getByRole('button', { name: 'Làm mới' }))
    await waitFor(() => expect(requests).toHaveLength(before + 3))
  })
})
