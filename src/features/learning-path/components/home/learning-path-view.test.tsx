import type {
  LearningPath,
  SessionTest,
} from '@/features/learning-path/learning-path.type'
import {
  buildReviewItem,
  mockActivePath,
  mockPaceOptions,
  mockReviewSession,
  mockStarterPath,
} from '@/testing/fixtures/learning-path'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import LearningPathView from './learning-path-view'

const navigate = vi.fn()

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user: { balance: 100 } }),
  useNavigate: () => navigate,
  useRequiredUser: () => ({ id: 'u1', fullName: 'Nguyễn Văn An' }),
  useMediaQuery: () => true,
}))
vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <LearningPathView />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

function openPage(path: LearningPath) {
  server.use(
    http.get('*/v1/learning-path/me', () =>
      HttpResponse.json({ success: true, data: path }),
    ),
    http.get('*/v1/learning-path/pace-options', () =>
      HttpResponse.json({ success: true, data: mockPaceOptions }),
    ),
  )
  return renderPage()
}

const heading = (name: string | RegExp) =>
  screen.findByRole('heading', { name })

describe('LearningPathView', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      now: new Date(2026, 11, 25, 9),
      toFake: ['Date'],
    })
    vi.clearAllMocks()
    localStorage.clear()
  })
  afterEach(() => vi.useRealTimers())

  it('[AC21] shows the road, the session of today, the week and the goal', async () => {
    openPage(mockActivePath)

    expect(await heading('Buổi hôm nay')).toBeInTheDocument()
    const road = screen.getByRole('list', { name: 'Các buổi của chặng 1' })
    expect(within(road).getAllByRole('button')).toHaveLength(6)
    expect(
      within(road).getByRole('button', { name: 'Buổi 3, Hôm nay' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      within(road).getByRole('img', { name: '+20 credit' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Chặng 1, đang tới mốc 5.5. Chủ đề: Nhà ở và nơi chốn, Công việc và học tập',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Chặng này tập trung Part 3, chú ý độ trôi chảy.'),
    ).toBeInTheDocument()
    expect(
      within(road).getByRole('button', { name: /^Mini test/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Bắt đầu buổi 3' }),
    ).toHaveAttribute(
      'href',
      '/forecast/quy-4-2026/practice/fq-cue?from=learning-path&task=task-1',
    )
    expect(screen.getByText('2 trên 3 buổi')).toBeInTheDocument()
    expect(screen.getByText(/chờ bạn tới hết Chủ nhật/)).toBeInTheDocument()
    expect(await heading('Mục tiêu 6.5')).toBeInTheDocument()
  })

  it('[AC21] shows the results of a finished session, then goes back to the next one', async () => {
    const user = openPage(mockActivePath)

    await user.click(
      await screen.findByRole('button', { name: 'Buổi 1, Đã xong' }),
    )
    expect(await heading('Buổi 1, thứ Hai')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Band 5\.5/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Về buổi tiếp theo' }))
    expect(await heading('Buổi hôm nay')).toBeInTheDocument()
  })

  it('[AC21, AC45] shows the milestones with their weeks and rewards on the whole journey', async () => {
    const user = openPage(mockActivePath)

    await user.click(await screen.findByRole('tab', { name: 'Cả hành trình' }))

    const road = screen.getByRole('list', { name: 'Các mốc tới mục tiêu' })
    expect(within(road).getAllByRole('listitem')).toHaveLength(4)
    expect(within(road).getByText('10 tuần')).toBeInTheDocument()
    expect(
      within(road).getAllByRole('img', { name: '+50 credit' }),
    ).toHaveLength(3)
  })

  it('[AC38] shows the starter week as temporary, with the two faster ways', async () => {
    const user = openPage(mockStarterPath)

    expect(
      await heading('Còn 2 câu nữa là có lộ trình của riêng bạn'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('tab')).toBeNull()
    expect(
      screen.getByRole('link', { name: 'Trả lời câu 4' }),
    ).toBeInTheDocument()

    server.use(
      http.post('*/v1/learning-path/test', () =>
        HttpResponse.json({ success: true, data: { mockTestId: 'm1' } }),
      ),
    )
    await user.click(
      screen.getByRole('button', { name: 'Làm bài đo 7 phút, miễn phí' }),
    )
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/mock-test/m1'))

    await user.click(screen.getByRole('button', { name: 'Mình biết band rồi' }))
    expect(
      await screen.findByRole('dialog', { name: 'Điều chỉnh lộ trình' }),
    ).toBeInTheDocument()
  })

  it('[AC26] asks for a new date when the exam date has passed', async () => {
    const user = openPage({ ...mockActivePath, stage: 'PAUSED' })

    expect(await heading('Ngày thi của bạn đã qua')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Chọn ngày thi mới' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('[AC41] suggests a higher target when this one is reached', async () => {
    openPage({ ...mockActivePath, stage: 'COMPLETED', journey: null })

    expect(await heading('Bạn đã tới mục tiêu 6.5')).toBeInTheDocument()
  })

  it('[AC2] leads to the survey when there is no path', async () => {
    openPage({ ...mockActivePath, stage: 'SURVEY', goal: null })

    expect(
      await screen.findByRole('link', { name: 'Làm khảo sát' }),
    ).toHaveAttribute('href', '/onboarding')
  })

  it('[AC14, AC10] says that the date is tight and that a silent test does not count', async () => {
    openPage({
      ...mockActivePath,
      tight: { reachableBand: 5.5 },
      test: { kind: 'placement', state: 'SILENT', mockTestId: 'm1', points: 0 },
    })

    expect(await screen.findByText(/bạn kịp mốc 5\.5/)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Làm lại miễn phí' }),
    ).toBeInTheDocument()
  })

  it('[AC49] offers the measured band and saves it only when the learner agrees', async () => {
    const bodies: unknown[] = []
    const user = openPage({ ...mockActivePath, levelHint: { suggested: 6 } })
    server.use(
      http.put('*/v1/learning-path/goal', async ({ request }) => {
        bodies.push(await request.json())
        return HttpResponse.json({ success: true, data: mockActivePath })
      }),
    )

    await user.click(await screen.findByRole('button', { name: 'Dùng 6.0' }))
    expect(bodies).toEqual([])
    await user.click(
      await screen.findByRole('button', { name: 'Lưu thay đổi' }),
    )

    await waitFor(() =>
      expect(bodies).toEqual([expect.objectContaining({ speakingBand: 6 })]),
    )
  })

  it('[AC26, AC47] shows the estimate and does not send an unchanged band', async () => {
    const bodies: unknown[] = []
    const user = openPage(mockActivePath)
    server.use(
      http.put('*/v1/learning-path/goal', async ({ request }) => {
        bodies.push(await request.json())
        return HttpResponse.json({ success: true, data: mockActivePath })
      }),
    )

    await user.click(await screen.findByText('Điều chỉnh'))
    const dialog = await screen.findByRole('dialog')
    expect(
      await within(dialog).findByText('Tới 6.5 trong khoảng 34 tuần'),
    ).toBeInTheDocument()

    await user.click(within(dialog).getByRole('radio', { name: /Tăng tốc/ }))
    expect(
      within(dialog).getByText('Tới 6.5 trong khoảng 23 tuần'),
    ).toBeInTheDocument()
    await user.click(
      within(dialog).getByRole('button', { name: 'Lưu thay đổi' }),
    )

    await waitFor(() =>
      expect(bodies).toEqual([
        {
          targetBand: 6.5,
          examDate: '2027-09-12',
          studyDays: [1, 3, 5],
          pace: 'FAST',
        },
      ]),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('[AC45] tells a new reward once', async () => {
    const news = [
      {
        key: 'step-1',
        type: 'STEP_DONE' as const,
        points: 20,
        at: '2026-12-25T01:00:00.000Z',
        passed: null,
      },
    ]
    openPage({ ...mockActivePath, news })
    await waitFor(() => expect(toast.success).toHaveBeenCalledTimes(1))

    openPage({ ...mockActivePath, news })
    await waitFor(() =>
      expect(
        screen.getAllByRole('heading', { name: 'Buổi hôm nay' }),
      ).toHaveLength(2),
    )
    expect(toast.success).toHaveBeenCalledTimes(1)
  })

  it('[learning-path-v2 AC53] repeats what the learner wants, then closes the review', async () => {
    const closed = vi.fn()
    const user = openPage({ ...mockActivePath, session: mockReviewSession })
    server.use(
      http.put('*/v1/learning-path/session/:id/finish', ({ params }) => {
        closed(params.id)
        return HttpResponse.json({ success: true, data: mockActivePath })
      }),
    )

    expect(await screen.findByText(/không bắt buộc/)).toBeInTheDocument()
    const [first, second] = screen.getAllByRole('link', { name: 'Luyện lại' })
    expect(first).toHaveAttribute(
      'href',
      '/forecast/quy-4-2026/practice/fq-cue?from=learning-path&task=review-1',
    )
    expect(second).toBeInTheDocument()
    expect(screen.getByText(/Lần trước 4\.0/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Band 5\.5/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Xong buổi ôn' }))

    expect(
      await screen.findByRole('link', { name: 'Bắt đầu buổi 3' }),
    ).toBeInTheDocument()
    expect(closed).toHaveBeenCalledWith('session-review')
  })

  it('[learning-path-v2 AC53] invites to rest when there is nothing to repeat', async () => {
    openPage({
      ...mockActivePath,
      session: { ...mockReviewSession, tasks: [] },
    })

    expect(await screen.findByText(/nghỉ một buổi/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Xong buổi ôn' })).toBeEnabled()
  })

  it('[learning-path-v2 AC52] suggests questions to repeat without counting them', async () => {
    openPage({
      ...mockActivePath,
      review: [buildReviewItem('q-1'), buildReviewItem('q-2', { band: 4 })],
    })

    const card = (await heading('Nên ôn')).closest('section')!
    expect(within(card).getAllByRole('listitem')).toHaveLength(2)
    expect(
      within(card).getByText(/lần gần nhất 4\.0\. Chú ý đúng ngữ pháp hơn/),
    ).toBeInTheDocument()
    expect(
      within(card).getAllByRole('link', { name: 'Luyện lại' })[0],
    ).toHaveAttribute(
      'href',
      '/forecast/quy-4-2026/practice/fq-q-1?from=learning-path',
    )
    expect(
      within(card).getByRole('link', { name: 'Xem tất cả' }),
    ).toHaveAttribute('href', '/learning-path/review')
  })

  it('[learning-path-v2 AC16] offers one question to repeat after a session', async () => {
    openPage({ ...mockActivePath, repeat: buildReviewItem('q-1') })

    expect(await heading('Muốn nói thêm một câu?')).toBeInTheDocument()
  })

  const miniTest = (test: Partial<SessionTest> = {}): LearningPath => ({
    ...mockActivePath,
    session: {
      ...mockReviewSession,
      id: 'session-test',
      kind: 'MINI_TEST',
      tasks: [],
      test: { state: 'AVAILABLE', mockTestId: null, mock: null, ...test },
    },
  })

  it('[learning-path-v2 AC22] starts the Mini test for free', async () => {
    const bodies: unknown[] = []
    const user = openPage(miniTest())
    server.use(
      http.post('*/v1/learning-path/test', async ({ request }) => {
        bodies.push(await request.json())
        return HttpResponse.json({ success: true, data: { mockTestId: 'm5' } })
      }),
    )

    await user.click(
      await screen.findByRole('button', { name: 'Làm Mini test' }),
    )

    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/mock-test/m5'))
    expect(bodies).toEqual([{ kind: 'mini', acceptedPoints: 0 }])
  })

  it('[learning-path-v2 AC49] names what is lost before it skips the Mini test', async () => {
    const closed = vi.fn()
    const user = openPage(miniTest())
    server.use(
      http.put('*/v1/learning-path/session/:id/finish', ({ params }) => {
        closed(params.id)
        return HttpResponse.json({ success: true, data: mockActivePath })
      }),
    )

    await user.click(await screen.findByRole('button', { name: /^Bỏ qua/ }))
    const dialog = await screen.findByRole('alertdialog')
    expect(dialog).toHaveTextContent(/không có báo cáo của chặng này/)
    expect(
      within(dialog).getByRole('img', { name: /10 credit/ }),
    ).toBeInTheDocument()
    expect(closed).not.toHaveBeenCalled()

    await user.click(within(dialog).getByRole('button', { name: 'Bỏ qua' }))
    await waitFor(() => expect(closed).toHaveBeenCalledWith('session-test'))
  })

  it('[learning-path-v2 Q1] puts the full mock test first shortly before the exam', async () => {
    openPage(miniTest({ mock: { type: 'full_test', points: 50 } }))

    expect(
      await screen.findByRole('link', { name: /Thi thử cả bài/ }),
    ).toHaveAttribute('href', '/mock-test?type=full_test')
    expect(screen.getByRole('button', { name: 'Làm Mini test' })).toBeEnabled()
  })

  it('[learning-path-v2 AC49] cannot skip a Mini test that is being scored', async () => {
    openPage(miniTest({ state: 'SCORING', mockTestId: 'm5' }))

    expect(
      await screen.findByRole('link', { name: 'Xem tiến trình chấm' }),
    ).toHaveAttribute('href', '/mock-test/m5')
    expect(screen.queryByRole('button', { name: /^Bỏ qua/ })).toBeNull()
  })

  it('[learning-path-v2 AC55] encourages with the practice average', async () => {
    openPage({
      ...mockActivePath,
      level: { ...mockActivePath.level!, practice: 5.3 },
      encouragement: 'NEAR_MILESTONE',
    })

    expect(
      await screen.findByText('Điểm luyện của bạn đang 5.3, gần mốc 5.5 rồi!'),
    ).toBeInTheDocument()
  })

  it('[learning-path-v2 AC55] says that one session is left in the stage', async () => {
    openPage({ ...mockActivePath, encouragement: 'LAST_SESSION' })

    expect(
      await screen.findByText('Chỉ còn một buổi nữa là xong chặng này!'),
    ).toBeInTheDocument()
  })

  it('[learning-path-v2 AC25] links to the report of the stage before', async () => {
    openPage({
      ...mockActivePath,
      step: { ...mockActivePath.step!, number: 3, lastTestId: 'm4' },
    })

    expect(
      await screen.findByRole('link', { name: 'Xem báo cáo chặng 2' }),
    ).toHaveAttribute('href', '/learning-path/report/m4')
  })

  it('[learning-path-v2 AC34, AC36] names the measured band next to a higher learning band', async () => {
    const user = openPage({
      ...mockActivePath,
      level: {
        ...mockActivePath.level!,
        overall: 5.5,
        measured: 5,
        practice: 5.3,
      },
    })

    const card = (await heading('Mục tiêu 6.5')).closest('section')!
    const figures = within(card)
      .getAllByRole('term')
      .map((term) => term.parentElement!.textContent)
    expect(figures).toEqual([
      'Band đang học5.5',
      'Bài kiểm tra đo được5.0',
      'Điểm luyện trung bình5.3',
      'Mốc kế tiếp5.5',
    ])

    await user.click(within(card).getByRole('button', { name: 'Điều chỉnh' }))
    expect(
      await screen.findByText(/Thấp nhất 5\.0, là band bài kiểm tra đã đo/),
    ).toBeInTheDocument()
  })

  it('[learning-path-v2 AC28] keeps a paid test on the card of the goal, not above the session', async () => {
    openPage({
      ...mockActivePath,
      test: {
        kind: 'milestone',
        state: 'AVAILABLE',
        mockTestId: null,
        points: 50,
      },
    })

    expect(
      await screen.findByRole('button', { name: /Thi lại bài lên mốc/ }),
    ).toBeEnabled()
    expect(
      screen.queryByRole('heading', { name: 'Bài kiểm tra mốc' }),
    ).toBeNull()
  })

  const passedNews = (points = 50) => [
    {
      key: 'step-9',
      type: 'STEP_DONE' as const,
      points: 20,
      at: '2026-12-25T02:00:00.000Z',
      passed: null,
    },
    {
      key: 'test-1',
      type: 'MILESTONE_PASSED' as const,
      points,
      at: '2026-12-25T01:00:00.000Z',
      passed: {
        from: 5,
        to: 5.5,
        weeks: 9,
        sessions: 26,
        criterion: 'fluency' as const,
      },
    },
  ]

  it('[AC45] congratulates once on a passed milestone', async () => {
    const user = openPage({ ...mockActivePath, news: passedNews() })

    const dialog = await screen.findByRole('dialog', {
      name: 'Chạm mốc 5.5 rồi, An ơi!',
    })
    expect(dialog).toHaveAccessibleDescription(
      'Từ 5.0 lên 5.5 sau 9 tuần và 26 buổi luyện. Độ trôi chảy tăng nhiều nhất.',
    )
    expect(
      within(dialog).getByRole('img', { name: '+50 credit' }),
    ).toBeInTheDocument()
    expect(
      within(dialog).getByRole('link', { name: 'Xem tiến bộ' }),
    ).toHaveAttribute('href', '/learning-path/progress')

    await user.click(
      within(dialog).getByRole('button', { name: 'Đi tiếp tới 5.5' }),
    )
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(toast.success).not.toHaveBeenCalled()

    openPage({ ...mockActivePath, news: passedNews() })
    await waitFor(() =>
      expect(
        screen.getAllByRole('heading', { name: 'Buổi hôm nay' }),
      ).toHaveLength(2),
    )
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('[AC45] suggests a higher goal at the target, without a reward paid before', async () => {
    const user = openPage({
      ...mockActivePath,
      stage: 'COMPLETED',
      journey: {
        milestones: mockActivePath.journey!.milestones.map((milestone) => ({
          ...milestone,
          state: 'PASSED' as const,
        })),
      },
      news: passedNews(0),
    })

    const dialog = await screen.findByRole('dialog', { name: /Chạm mốc/ })
    expect(within(dialog).queryByRole('img', { name: /credit/ })).toBeNull()
    await user.click(
      within(dialog).getByRole('button', { name: 'Đặt mục tiêu cao hơn' }),
    )
    expect(
      await screen.findByRole('dialog', { name: 'Điều chỉnh lộ trình' }),
    ).toBeInTheDocument()
  })

  it('[AC40] shows an open milestone test above the session', async () => {
    openPage({
      ...mockActivePath,
      test: {
        kind: 'milestone',
        state: 'AVAILABLE',
        mockTestId: null,
        points: 0,
      },
    })

    const notice = await heading('Bài kiểm tra mốc')
    expect(
      notice.compareDocumentPosition(await heading('Buổi hôm nay')) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Làm bài kiểm tra' }),
    ).toBeEnabled()
  })

  it('offers to try again when the path could not be loaded', async () => {
    let isDown = true
    server.use(
      http.get('*/v1/learning-path/me', () =>
        isDown
          ? HttpResponse.json({ success: false }, { status: 500 })
          : HttpResponse.json({ success: true, data: mockActivePath }),
      ),
    )
    const user = renderPage()

    expect(
      await screen.findByText('Chưa tải được lộ trình của bạn'),
    ).toBeInTheDocument()
    isDown = false
    await user.click(screen.getByRole('button', { name: 'Thử lại' }))

    expect(await heading('Buổi hôm nay')).toBeInTheDocument()
  })
})
