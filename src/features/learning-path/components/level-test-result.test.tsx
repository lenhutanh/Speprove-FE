import type {
  LearningPath,
  StageReport,
} from '@/features/learning-path/learning-path.type'
import type { LevelTestType } from '@/features/practice/mock-test.constants'
import type { MockTestResponseDto } from '@/features/practice/mock-test.type'
import { mockActivePath } from '@/testing/fixtures/learning-path'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import LevelTestResult from './level-test-result'

const navigate = vi.fn()

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user: { balance: 100 } }),
  useNavigate: () => navigate,
  useMediaQuery: () => true,
}))
vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

const answers = (...words: string[]) =>
  words.map((transcriptPreview, index) => ({
    id: `a${index}`,
    summary: { transcriptPreview },
  })) as MockTestResponseDto['attempts']

const session = {
  id: 'm1',
  type: 'placement',
  status: 'COMPLETED',
  totalQuestions: 6,
  startedAt: '2026-12-25T00:50:00.000Z',
  result: {
    overall: 5,
    average: 5.1,
    fluency: 4.5,
    lexical: 5.5,
    grammar: 5,
    pronunciation: 5.5,
  },
  attempts: answers('I do', 'Yes', 'My home', '', 'Well', 'People'),
} as MockTestResponseDto

const report: StageReport = {
  stage: 2,
  themes: [
    { id: 't1', name: 'Nhà ở' },
    { id: 't2', name: 'Du lịch' },
  ],
  parts: [
    { part: 1, practice: 5.2, test: 5.5 },
    { part: 2, practice: 5, test: 5 },
    { part: 3, practice: 4.6, test: null },
  ],
  grown: 'lexical',
  weak: 'grammar',
  next: { part: 3, criterion: 'grammar' },
  points: 10,
}

function openResult(
  changes: Partial<MockTestResponseDto> = {},
  path: Partial<LearningPath> = {},
  kind: LevelTestType = 'placement',
) {
  server.use(
    http.get('*/v1/learning-path/me', () =>
      HttpResponse.json({
        success: true,
        data: { ...mockActivePath, ...path },
      }),
    ),
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LevelTestResult session={{ ...session, ...changes }} kind={kind} />
    </QueryClientProvider>,
  )
}

describe('LevelTestResult', () => {
  it('[AC11] shows the range, the distance, the criteria and that it is an estimate', async () => {
    openResult()

    expect(
      screen.getByRole('heading', { name: 'Bạn đang ở khoảng 5.0–5.5' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Còn 1.5 band nữa là tới mục tiêu 6.5.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('list', { name: 'Các mốc tới mục tiêu' }),
    ).toBeInTheDocument()

    const cards = screen
      .getAllByText(/^(Trôi chảy và mạch lạc|Từ vựng|Ngữ pháp|Phát âm)$/)
      .map((label) => label.closest('li')!)
    expect(cards.map((card) => card.textContent)).toEqual([
      'Trôi chảy và mạch lạc4.5Cần luyện trước',
      'Từ vựng5.5Điểm mạnh',
      'Ngữ pháp5.0',
      'Phát âm5.5Điểm mạnh',
    ])
    expect(
      screen.getByText(/ước lượng của AI từ 6 câu trả lời/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Xem lộ trình của mình' }),
    ).toHaveAttribute('href', '/learning-path')
  })

  it('[AC11] says so when the target is already reached', async () => {
    openResult({ result: { ...session.result!, overall: 6.5, average: 6.4 } })

    expect(
      screen.getByRole('heading', { name: 'Bạn đang ở khoảng 6.0–6.5' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Bạn đang ở mức mục tiêu 6.5 rồi.'),
    ).toBeInTheDocument()
  })

  it('[AC9] offers a failed test again for free, without a word about a refund', async () => {
    server.use(
      http.post('*/v1/learning-path/test', () =>
        HttpResponse.json({ success: true, data: { mockTestId: 'm2' } }),
      ),
    )
    openResult(
      { status: 'FAILED', result: undefined },
      {
        test: {
          kind: 'placement',
          state: 'AVAILABLE',
          mockTestId: null,
          points: 0,
        },
      },
    )

    expect(
      screen.getByRole('heading', { name: 'Bài đo trình độ gặp lỗi khi chấm' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/hoàn/)).toBeNull()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Làm lại miễn phí' }),
    )
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/mock-test/m2'))
  })

  it('[AC10] shows no level when half of the answers have no words', () => {
    openResult({ attempts: answers('I do', '', '', '', 'Well', 'People') })

    expect(
      screen.getByRole('heading', {
        name: 'Mình chưa nghe được tiếng của bạn',
      }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Bốn tiêu chí của bạn')).toBeNull()
  })

  it('[learning-path-v2 AC33] asks only for the answers that could not be scored', () => {
    const attempts = answers('I do', 'Yes', 'My home')!.map(
      (answer, index) => ({
        ...answer,
        status: index === 1 ? ('FAILED' as const) : ('DONE' as const),
      }),
    )
    openResult({ status: 'RETRY', result: undefined, attempts })

    expect(
      screen.getByRole('heading', { name: 'Còn 1 câu cần thu lại' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Thu lại 1 câu' })).toHaveAttribute(
      'href',
      '/mock-test/m1',
    )
  })

  it('[learning-path-v2 AC25] shows the report of the stage after the Mini test', async () => {
    server.use(
      http.get('*/v1/learning-path/report/m1', () =>
        HttpResponse.json({ success: true, data: report }),
      ),
    )
    openResult({ type: 'mini' }, {}, 'mini')

    expect(
      await screen.findByRole('heading', { name: 'Bạn đi hết chặng 2 rồi' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('row', { name: /Part 1.*Band 5\.2.*Band 5\.5/ }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Nhà ở, Du lịch/)).toBeInTheDocument()
    expect(
      screen.getByText('Chặng sau tập trung Part 3, chú ý ngữ pháp.'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Bạn đang ở khoảng/)).toBeNull()
  })

  it('[learning-path-v2 AC25] names one criterion once when it grew most and is still the lowest', async () => {
    server.use(
      http.get('*/v1/learning-path/report/m1', () =>
        HttpResponse.json({
          success: true,
          data: { ...report, grown: 'grammar' },
        }),
      ),
    )
    openResult({ type: 'mini' }, {}, 'mini')

    expect(await screen.findByText(/đây vẫn là phần/)).toBeInTheDocument()
    expect(screen.queryByText(/^Nên chú ý thêm/)).toBeNull()
  })

  it('[learning-path-v2 AC24] offers a silent Mini test again', async () => {
    const test = { state: 'SILENT' as const, mockTestId: 'm1', mock: null }
    openResult(
      { type: 'mini', attempts: answers('', '') },
      { session: { ...mockActivePath.session!, kind: 'MINI_TEST', test } },
      'mini',
    )

    expect(
      await screen.findByRole('button', { name: 'Làm lại miễn phí' }),
    ).toBeEnabled()
  })

  const lowPart3 = {
    ...session.result!,
    byPart: [
      { ...session.result!, part: 1, overall: 5.5 },
      { ...session.result!, part: 3, overall: 4.5 },
    ],
  }

  it('[learning-path-v2 AC29] says what is missing for the milestone and goes on first', async () => {
    openResult(
      { type: 'milestone', result: lowPart3 },
      {
        test: {
          kind: 'milestone',
          state: 'AVAILABLE',
          mockTestId: null,
          points: 50,
        },
      },
      'milestone',
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Lần này bạn được 5.0, mốc là 5.5',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Còn thiếu 0\.5 band.*Part 3 với 4\.5/),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Học tiếp' })).toHaveAttribute(
      'href',
      '/learning-path',
    )
    expect(screen.getByRole('button', { name: /Thi lại ngay/ })).toBeEnabled()
    expect(
      screen.getByText(
        /Xong thêm một chặng nữa là bạn có một bài kiểm tra lên mốc miễn phí/,
      ),
    ).toBeInTheDocument()
  })

  it('[learning-path-v2 AC29] names no part when all have the same score', async () => {
    const byPart = lowPart3.byPart.map((part) => ({ ...part, overall: 5 }))
    openResult(
      { type: 'milestone', result: { ...lowPart3, byPart } },
      {},
      'milestone',
    )

    expect(await screen.findByText(/Còn thiếu 0\.5 band\./)).toBeInTheDocument()
    expect(screen.queryByText(/kéo xuống/)).toBeNull()
  })

  it('[learning-path-v2 AC29] shows the level after a passed milestone', async () => {
    const passed = { from: 4.5, to: 5, weeks: 3, sessions: 9, criterion: null }
    openResult(
      { type: 'milestone' },
      {
        news: [
          {
            key: 'm1',
            type: 'MILESTONE_PASSED',
            points: 50,
            at: '2026-12-25T01:00:00.000Z',
            passed,
          },
        ],
      },
      'milestone',
    )

    expect(
      await screen.findByRole('heading', { name: 'Bạn đang ở khoảng 5.0–5.5' }),
    ).toBeInTheDocument()
  })

  it('[learning-path-v2 AC54] marks a Mini test as silent when any part has no spoken words', async () => {
    const part2Silent = [
      { id: 'a1', part: 1, summary: { transcriptPreview: 'I do' } },
      { id: 'a2', part: 1, summary: { transcriptPreview: 'Yes' } },
      { id: 'a3', part: 1, summary: { transcriptPreview: 'Home' } },
      { id: 'a4', part: 2, summary: { transcriptPreview: '' } },
      { id: 'a5', part: 3, summary: { transcriptPreview: 'Well' } },
      { id: 'a6', part: 3, summary: { transcriptPreview: 'People' } },
    ] as MockTestResponseDto['attempts']
    const test = { state: 'SILENT' as const, mockTestId: 'm1', mock: null }
    openResult(
      { type: 'mini', attempts: part2Silent },
      { session: { ...mockActivePath.session!, kind: 'MINI_TEST', test } },
      'mini',
    )

    expect(
      screen.getByRole('heading', {
        name: 'Mình chưa nghe được tiếng của bạn',
      }),
    ).toBeInTheDocument()
  })

  it('[learning-path-v2 AC29] recognizes an old passed milestone from journey.milestones even when news was truncated', async () => {
    openResult(
      {
        type: 'milestone',
        startedAt: '2026-08-01T00:00:00.000Z',
        result: { ...session.result!, overall: 5.5, average: 5.5 },
      },
      {
        journey: {
          milestones: [
            {
              band: 5.5,
              weeks: 10,
              state: 'PASSED',
              reward: 0,
              passedAt: '2026-08-01T01:00:00.000Z',
            },
            {
              band: 7,
              weeks: 12,
              state: 'CURRENT',
              reward: 50,
              passedAt: null,
            },
          ],
        },
        news: [],
      },
      'milestone',
    )

    expect(
      await screen.findByRole('heading', { name: /Bạn đang ở khoảng/ }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/mốc là/)).toBeNull()
  })

  it('[learning-path-v2 AC29] does not measure an old test against the milestone of now', async () => {
    openResult(
      { type: 'milestone', startedAt: '2026-11-01T01:00:00.000Z' },
      {
        news: [
          {
            key: 'm2',
            type: 'MILESTONE_PASSED',
            points: 50,
            at: '2026-12-20T01:00:00.000Z',
            passed: {
              from: 5,
              to: 5.5,
              weeks: 3,
              sessions: 9,
              criterion: null,
            },
          },
        ],
      },
      'milestone',
    )

    expect(
      await screen.findByRole('heading', { name: /Bạn đang ở khoảng/ }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/mốc là/)).toBeNull()
  })

  it('waits for the score, and continues a test that is not finished', () => {
    openResult({ status: 'PROCESSING', result: undefined })
    expect(
      screen.getByRole('heading', { name: 'Đang chấm bài của bạn' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Làm tiếp' })).toBeNull()

    openResult({ status: 'IN_PROGRESS', result: undefined })
    expect(screen.getByRole('link', { name: 'Làm tiếp' })).toHaveAttribute(
      'href',
      '/mock-test/m1',
    )
  })
})
