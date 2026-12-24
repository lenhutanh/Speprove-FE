import { PERMISSION } from '@/constants/permission'
import {
  adminPage,
  openAdminPage,
  stubChartSize,
  stubPointerApis,
} from '@/testing/admin-page'
import {
  MOCK_FORECAST_Q2_ID,
  mockContentStats,
  mockLearnerOverview,
  mockMockTestStats,
} from '@/testing/fixtures/analytics'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AnalyticsView } from './analytics-view'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)

const CAN_OPEN = [
  PERMISSION.TOPIC.VIEW,
  PERMISSION.QUESTION.VIEW,
  PERMISSION.QUESTION.LIST,
]

const PATHS = {
  overview: 'attempt/stats/overview',
  content: 'attempt/stats/content',
  mockTest: 'mock-test/stats',
}

const LEVELS = 'Người học theo band trung bình'
const CRITERIA = 'Điểm trung bình bốn tiêu chí'
const MOCK_TESTS = 'Kết quả thi thử'
const CONTENT = 'Nội dung theo từng part'

let requests: string[] = []

const answer = (path: string, data: object) =>
  server.use(
    http.get(`*/v1/${path}`, ({ request }) => {
      requests.push(request.url.split('/v1/')[1])
      return HttpResponse.json({ success: true, data })
    }),
  )

const block = (name: string) => within(screen.getByRole('region', { name }))

const rowsOf = (name: string) =>
  block(name)
    .getAllByRole<HTMLTableRowElement>('row')
    .slice(1)
    .map((row) => [...row.cells].map((cell) => cell.textContent))

const choose = async (select: string, option: string) => {
  await userEvent.click(screen.getByRole('combobox', { name: select }))
  await userEvent.click(screen.getByRole('option', { name: option }))
}

describe('AnalyticsView', () => {
  beforeAll(() => {
    stubPointerApis()
    stubChartSize()
  })
  beforeEach(() => {
    openAdminPage(CAN_OPEN)
    requests = []
    answer(PATHS.overview, mockLearnerOverview)
    answer(PATHS.content, mockContentStats)
    answer(PATHS.mockTest, mockMockTestStats)
  })

  it('[AC14] shows how many learners are at each level, and the average', async () => {
    renderScreen(<AnalyticsView />)

    expect(
      await screen.findByText(
        '200 người có điểm. Trung bình 5.6, tăng 0.3 so với Quý 2, 2026.',
      ),
    ).toBeInTheDocument()
    expect(await block(LEVELS).findByText('75')).toBeInTheDocument()
  })

  it('[AC13] compares each criterion with the quarter before', async () => {
    renderScreen(<AnalyticsView />)

    expect(await screen.findByText('So với Quý 2, 2026')).toBeInTheDocument()
    expect(
      block(CRITERIA)
        .getAllByRole('listitem')
        .map((row) => row.textContent),
    ).toEqual([
      'Trôi chảy5.8Tăng 0.2',
      'Từ vựng5.7Như cũ',
      'Ngữ pháp–',
      'Phát âm5.1Giảm 0.3',
    ])
  })

  it('[AC15] counts the mock tests of each type', async () => {
    renderScreen(<AnalyticsView />)

    await screen.findByText('Cả bài thi')
    expect(rowsOf(MOCK_TESTS)).toEqual([
      ['Part 1', '0', '0', '0', '0', '–'],
      ['Part 2', '4', '1', '1', '0', '–'],
      ['Part 3', '0', '0', '0', '0', '–'],
      ['Cả bài thi', '31', '15', '4', '1', '5.4'],
    ])
  })

  it('[AC11][AC12] lists the content in the chosen order', async () => {
    const { unmount } = renderScreen(<AnalyticsView />)

    expect(await screen.findByText('Robots')).toBeInTheDocument()
    expect(rowsOf(CONTENT)).toEqual([['Robots', '15', 'Từ vựng 3.9', '4.3']])
    expect(
      screen.getByText(
        'Đã có người luyện 18 trên 25 chủ đề của bộ đề. Bảng hiện 1 chủ đề đầu.',
      ),
    ).toBeInTheDocument()

    await choose('Thứ tự', 'Luyện nhiều nhất trước')
    expect(adminPage.setQueryParams).toHaveBeenLastCalledWith(
      { order: 'mostUsed' },
      { replace: true },
    )
    unmount()

    openAdminPage(CAN_OPEN, { order: 'mostUsed' })
    renderScreen(<AnalyticsView />)
    await screen.findByText('Hometown')
    expect(rowsOf(CONTENT)).toEqual([
      ['Hometown', '320', '', '–'],
      ['Nội dung đã xóa', '80', '', '–'],
    ])
  })

  it.each([
    [undefined, CAN_OPEN, '/admin/topics/robots'],
    ['3', CAN_OPEN, '/admin/questions/robots'],
    ['3', [PERMISSION.QUESTION.VIEW], undefined],
  ])(
    '[AC16] in part %s with %j, a name links to %s',
    async (part, codes, href) => {
      openAdminPage(codes, part ? { part } : {})
      renderScreen(<AnalyticsView />)

      const name = await screen.findByText('Robots')
      if (href) expect(name).toHaveAttribute('href', href)
      else expect(screen.queryByRole('link')).toBeNull()
    },
  )

  it('[AC9] reads the set and the part of the address, and changes them', async () => {
    openAdminPage(CAN_OPEN, { forecast: MOCK_FORECAST_Q2_ID, part: '2' })
    renderScreen(<AnalyticsView />)

    await screen.findByText('Cả bài thi')
    await screen.findByText('Robots')
    await screen.findByRole('combobox', { name: 'Bộ đề' })
    expect([...requests].sort()).toEqual([
      `attempt/stats/content?forecastId=${MOCK_FORECAST_Q2_ID}&part=2`,
      `attempt/stats/overview?forecastId=${MOCK_FORECAST_Q2_ID}`,
      `mock-test/stats?forecastId=${MOCK_FORECAST_Q2_ID}`,
    ])

    await userEvent.click(screen.getByRole('tab', { name: 'Part 3' }))
    expect(adminPage.setQueryParams).toHaveBeenLastCalledWith(
      { part: 3 },
      { replace: true },
    )
    await choose('Bộ đề', 'Quý 2, 2026')
    expect(adminPage.setQueryParams).toHaveBeenLastCalledWith(
      { forecast: MOCK_FORECAST_Q2_ID },
      { replace: true },
    )
  })

  it('[AC4] says why each block is empty', async () => {
    const none = { current: null, previous: null }
    answer(PATHS.overview, {
      forecasts: [],
      forecast: null,
      previous: null,
      levels: mockLearnerOverview.levels.map((row) => ({
        ...row,
        learners: 0,
      })),
      average: none,
      criteria: {
        fluency: none,
        pronunciation: none,
        lexical: none,
        grammar: none,
      },
    })
    answer(
      PATHS.mockTest,
      mockMockTestStats.map((row) => ({ ...row, tests: 0 })),
    )
    answer(PATHS.content, {
      coverage: null,
      mostUsed: [],
      leastUsed: [],
      lowest: [],
      average: null,
    })
    renderScreen(<AnalyticsView />)

    expect(
      await screen.findAllByText('Chưa có lượt nào được chấm trong bộ đề này'),
    ).toHaveLength(2)
    expect(
      await screen.findByText('Chưa có bài thi thử nào trong bộ đề này'),
    ).toBeInTheDocument()
    expect(
      await screen.findByText(/cần ít nhất 10 lượt chấm/),
    ).toBeInTheDocument()
  })

  it('[AC4][AC18] keeps the other blocks when one fails, and reads it again', async () => {
    server.use(
      http.get(
        `*/v1/${PATHS.mockTest}`,
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderScreen(<AnalyticsView />)

    expect(await screen.findByText('Robots')).toBeInTheDocument()
    await userEvent.click(
      await block(MOCK_TESTS).findByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('Cả bài thi')).toBeInTheDocument()

    const button = screen.getByRole('button', { name: 'Làm mới số liệu' })
    await waitFor(() => expect(button).toBeEnabled())
    requests = []
    await userEvent.click(button)
    await waitFor(() => expect(requests).toHaveLength(3))
  })
})
