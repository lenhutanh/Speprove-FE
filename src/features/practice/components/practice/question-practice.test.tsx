import { ErrorCodes, formatCountdown } from '@/constants'
import { SPEAKING_TIME } from '@/features/practice/attempt.constants'
import type { AttemptListItem } from '@/features/practice/attempt.type'
import messages from '@/messages/vi.json'
import { buildFakeRecorder } from '@/testing/fake-recorder'
import { buildAnswer, buildSummary } from '@/testing/fixtures/attempt'
import { mockPricing } from '@/testing/fixtures/billing'
import { buildQuestion } from '@/testing/fixtures/forecast'
import { mockActivePath } from '@/testing/fixtures/learning-path'
import { openUrl } from '@/testing/mock-url'
import { server } from '@/testing/server'
import type { ForecastQuestionType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import QuestionPractice from './question-practice'

const mocks = vi.hoisted(() => ({
  auth: {} as Record<string, unknown>,
  recorder: {} as Record<string, unknown>,
  onUpdate: undefined as ((payload: unknown) => void) | undefined,
}))

vi.mock('@/hooks', () => ({
  useAuth: () => mocks.auth,
  useRecorder: () => mocks.recorder,
}))
vi.mock('@/components/providers/socket-provider', () => {
  const socket = {
    on: (_: string, listener: (payload: unknown) => void) => {
      mocks.onUpdate = listener
    },
    off: () => {},
  }
  return { useSocket: () => ({ socket, isConnected: true }) }
})
vi.mock('next/navigation', async () => ({
  useParams: () => ({ forecastSlug: 'quy-3-2026.f1', questionId: 'link-1' }),
  useSearchParams: (await import('@/testing/mock-url')).useMockSearchParams,
  notFound: () => {
    throw new Error('not found')
  },
}))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return { ...mockNavigation, usePathname: () => '/practice/link-1' }
})
vi.mock('@/queries/file.query', () => ({
  useUploadFileMutation: () => ({
    mutateAsync: async () => ({ fileId: 'file-1' }),
  }),
}))
vi.mock('@/hooks/use-audio', () => ({
  pausePlayingAudio: vi.fn(),
  useAudio: () => ({ time: 0, duration: 0, canPlay: true }),
}))

const ok = (data: unknown) => HttpResponse.json({ success: true, data })

const question = buildQuestion('Do you enjoy cooking?', {
  id: 'link-1',
  questionId: 'q-1',
  forecastTopic: {
    id: 'link-Cooking',
    topic: { id: 'Cooking', name: 'Cooking', slug: 'cooking' },
  },
  next: { id: 'link-2', content: 'Who cooks in your home?' },
} as Partial<ForecastQuestionType>)

const cueCard = {
  ...question,
  part: 2,
  content: 'Describe a meal you enjoyed',
  bulletPoints: ['Where it was'],
} as unknown as ForecastQuestionType

let answers: AttemptListItem[]

interface PageOptions {
  url?: string
  shown?: ForecastQuestionType
  onCreate?: () => Response
}

function openPage({
  url = '/?',
  shown = question,
  onCreate = () => ok(buildAnswer('answer-new', { status: 'PENDING' })),
}: PageOptions = {}) {
  openUrl(url)
  server.use(
    http.get('*/v1/forecast-question/link-1', () => ok(shown)),
    http.get('*/v1/forecast-question', () =>
      ok([shown, buildQuestion('Who cooks in your home?')]),
    ),
    http.get('*/v1/pricing', () => ok(mockPricing)),
    http.get('*/v1/learning-path/me', () => ok(mockActivePath)),
    http.get('*/v1/vocabulary', () => ok([])),
    http.get('*/v1/attempt', () => ok(answers)),
    http.post('*/v1/attempt', onCreate),
  )
  render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <QuestionPractice />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

/** Speaks for the given time and stops. */
async function speak(seconds: number) {
  const now = vi.spyOn(Date, 'now')
  const from = new Date('2026-12-24T03:00:00Z').getTime()
  now.mockReturnValue(from)
  await userEvent.click(
    await screen.findByRole('button', { name: 'Bắt đầu ghi âm' }),
  )
  now.mockReturnValue(from + seconds * 1000)
  await waitFor(() =>
    expect(screen.getByRole('timer')).toHaveTextContent(
      formatCountdown(SPEAKING_TIME[1] - seconds),
    ),
  )
  await userEvent.click(
    await screen.findByRole('button', { name: 'Dừng ghi âm' }),
  )
  now.mockRestore()
}

const send = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Gửi chấm' }))

describe('QuestionPractice', () => {
  beforeEach(() => {
    answers = []
    mocks.auth = {
      isAuthenticated: true,
      isLoading: false,
      user: { balance: 100 },
    }
    mocks.recorder = buildFakeRecorder()
  })

  it('[AC4] shows the question with its cost, its place and the way back to its topic', async () => {
    openPage()

    expect(
      await screen.findByRole('heading', { name: 'Do you enjoy cooking?' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('img', { name: '5 credit' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Câu 1 trên 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Câu trước' })).toBeDisabled()
    expect(screen.getByRole('link', { name: 'Câu sau' })).toHaveAttribute(
      'href',
      '/forecast/quy-3-2026.f1/practice/link-2',
    )
    expect(screen.getByRole('link', { name: 'Thoát' })).toHaveAttribute(
      'href',
      '/forecast/quy-3-2026.f1?part=1&unit=link-Cooking',
    )
  })

  it.each([
    ['/?', 'Chọn câu khác', '/forecast/quy-3-2026.f1'],
    ['/?from=learning-path&task=t1', 'Về lộ trình', '/learning-path'],
  ])('explains a question that left the set (%s)', async (url, label, href) => {
    openPage({ url })
    server.use(
      http.get('*/v1/forecast-question/link-1', () =>
        HttpResponse.json({ success: false }, { status: 404 }),
      ),
    )

    expect(
      await screen.findByText('Câu này không còn trong bộ đề'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: label })).toHaveAttribute(
      'href',
      href,
    )
  })

  it('takes a recording from the microphone to its result', async () => {
    openPage()
    await speak(12)
    expect(
      await screen.findByRole('group', { name: 'Bản thu của bạn' }),
    ).toBeInTheDocument()

    answers = [buildAnswer('answer-new', { status: 'SCORING' })]
    await send()
    expect(
      await screen.findByText('Chuyển giọng nói thành chữ'),
    ).toBeInTheDocument()

    answers = [buildAnswer('answer-new', { summary: buildSummary(6) })]
    act(() =>
      mocks.onUpdate?.({
        attemptId: 'answer-new',
        questionId: 'q-1',
        status: 'DONE',
      }),
    )

    expect(await screen.findByText('Chấm xong rồi')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Xem kết quả' })).toHaveAttribute(
      'href',
      '/practice/link-1/answer/answer-new',
    )
  })

  it.each([
    [4, 'Try to pause less.', 'Nói lại 5 credit'],
    [5, 'Câu này đạt band 5.0 rồi, bạn nói tốt lắm!', 'Nói lại 5 credit'],
  ])(
    '[learning-path-v2 AC16] tells under a score of %s in a session: %s',
    async (overall, text, again) => {
      openPage({ url: '/?from=learning-path&task=task-1' })
      const summary = buildSummary(overall)
      server.use(
        http.get('*/v1/attempt/answer-new', () =>
          ok({
            ...buildAnswer('answer-new', { summary }),
            evaluation: { fluency: { limitations: ['Try to pause less.'] } },
          }),
        ),
      )
      await speak(12)
      answers = [buildAnswer('answer-new', { summary })]
      await send()

      const panel = await screen.findByRole('region', {
        name: 'Ghi âm câu trả lời',
      })
      expect(await within(panel).findByText(text)).toBeInTheDocument()
      expect(within(panel).getByRole('button', { name: again })).toBeEnabled()
      expect(screen.queryByText(/Lần gần nhất/)).not.toBeInTheDocument()
    },
  )

  it('[learning-path-v2 Q3] gives a minute and a note before a cue card, which can be skipped', async () => {
    sessionStorage.clear()
    openPage({ shown: cueCard })

    await userEvent.click(
      await screen.findByRole('button', { name: 'Chuẩn bị 1 phút trước' }),
    )
    expect(screen.getByRole('timer')).toHaveTextContent('01:00')
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Ghi chú của bạn' }),
      'my grandma, pho',
    )
    expect(mocks.recorder.startRecording).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: 'Nói luôn' }))
    expect(mocks.recorder.startRecording).toHaveBeenCalledTimes(1)
    expect(await screen.findByText('my grandma, pho')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('[learning-path-v2 Q3] does not record by itself when the minute is over', async () => {
    openPage({ shown: cueCard })
    await userEvent.click(
      await screen.findByRole('button', { name: 'Chuẩn bị 1 phút trước' }),
    )

    const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 61_000)
    expect(
      await screen.findByRole('button', { name: 'Bắt đầu ghi âm' }),
    ).toBeInTheDocument()
    now.mockRestore()
    expect(mocks.recorder.startRecording).not.toHaveBeenCalled()
  })

  it('offers no preparation for the other parts', async () => {
    openPage()
    await screen.findByRole('button', { name: 'Bắt đầu ghi âm' })
    expect(screen.queryByRole('button', { name: /^Chuẩn bị/ })).toBeNull()
  })

  it('does not send an answer under 10 seconds', async () => {
    openPage()

    await speak(6)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Bài nói hơi ngắn',
    )
    expect(screen.queryByRole('button', { name: 'Gửi chấm' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Nói lại' })).toBeInTheDocument()
  })

  it('keeps the recording when sending fails and sends the same one again', async () => {
    const keys: (string | null)[] = []
    openPage()
    server.use(
      http.post('*/v1/attempt', ({ request }) => {
        keys.push(request.headers.get('Idempotency-Key'))
        return keys.length === 1
          ? HttpResponse.json({ success: false }, { status: 503 })
          : ok(buildAnswer('answer-new', { status: 'PENDING' }))
      }),
    )

    await speak(12)
    await send()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Chưa gửi được bài',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Gửi lại' }))

    await waitFor(() => expect(keys).toHaveLength(2))
    expect(keys[0]).toBe(keys[1])
  })

  it.each([
    [ErrorCodes.NO_SPEECH_DETECTED, 'Mình chưa nghe thấy bạn nói'],
    [ErrorCodes.UNREADABLE_AUDIO, 'Bản thu này không mở được'],
  ])('explains %s', async (errorCode, title) => {
    openPage({
      onCreate: () =>
        HttpResponse.json({ success: false, errorCode }, { status: 422 }),
    })

    await speak(12)
    await send()

    expect(await screen.findByRole('alert')).toHaveTextContent(title)
  })

  it('explains a blocked microphone', async () => {
    mocks.recorder.errorKind = 'permission_denied'
    openPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Trình duyệt đang chặn micro',
    )
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument()
  })

  it('says before the recording that credits are missing, and offers the free words', async () => {
    mocks.auth.user = { balance: 2 }
    openPage()
    await screen.findByRole('img', { name: '5 credit' })

    await userEvent.click(
      await screen.findByRole('button', { name: 'Bắt đầu ghi âm' }),
    )

    const dialog = await screen.findByRole('dialog')
    expect(
      within(dialog).getByRole('img', { name: '3 credit' }),
    ).toBeInTheDocument()
    expect(mocks.recorder.startRecording).not.toHaveBeenCalled()

    await userEvent.click(
      within(dialog).getByRole('button', {
        name: 'Để sau, ôn từ vựng miễn phí',
      }),
    )
    expect(screen.getByRole('tab', { name: 'Từ vựng' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('invites a guest instead of recording', async () => {
    mocks.auth = { isAuthenticated: false, isLoading: false, user: null }
    openPage()

    expect(
      await screen.findByRole('link', { name: 'Tạo tài khoản' }),
    ).toHaveAttribute('href', '/register')
    expect(screen.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute(
      'href',
      '/login?returnUrl=%2Fpractice%2Flink-1',
    )
    expect(screen.queryByRole('button', { name: 'Bắt đầu ghi âm' })).toBeNull()
  })

  it('[learning-path-v2 AC52] shows the last result, what to improve and five words', async () => {
    answers = [
      buildAnswer('answer-3', { status: 'SCORING', summary: undefined }),
      buildAnswer('answer-2', { summary: buildSummary(5.5, { grammar: 5 }) }),
      buildAnswer('answer-1', { summary: buildSummary(4) }),
    ]
    openPage()
    server.use(
      http.get('*/v1/attempt/answer-2', () =>
        ok({
          ...answers[1],
          evaluation: { grammar: { limitations: ['Thiếu chia thì quá khứ.'] } },
        }),
      ),
      http.get('*/v1/vocabulary', ({ request }) => {
        const limit = Number(new URL(request.url).searchParams.get('limit'))
        return ok(
          Array.from({ length: Math.min(limit, 8) }, (_, index) => ({
            id: `word-${index}`,
            text: `word ${index}`,
            meaning: `nghĩa ${index}`,
          })),
        )
      }),
    )

    const help = within(
      await screen.findByRole('region', { name: 'Trước khi nói' }),
    )
    expect(await help.findByText('Thiếu chia thì quá khứ.')).toBeInTheDocument()
    expect(help.getByRole('img', { name: /^Band 5\.5/ })).toBeInTheDocument()
    expect(help.getByRole('link', { name: 'Xem bài đó' })).toHaveAttribute(
      'href',
      '/practice/link-1/answer/answer-2',
    )
    expect(await help.findAllByRole('listitem')).toHaveLength(5)
  })

  it('shows no help for a new question without words', async () => {
    openPage()

    expect(
      await screen.findByRole('button', { name: 'Bắt đầu ghi âm' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Trước khi nói' })).toBeNull()
  })
})

describe('MyAnswers', () => {
  const openAnswers = async (list: AttemptListItem[]) => {
    answers = list
    openPage()
    await userEvent.click(
      await screen.findByRole('tab', { name: 'Bài đã nói' }),
    )
    return screen.findAllByRole('listitem')
  }

  beforeEach(() => {
    mocks.auth = {
      isAuthenticated: true,
      isLoading: false,
      user: { balance: 100 },
    }
  })

  it('offers the leaderboard from band 6.0, after a warning', async () => {
    const shared = vi.fn()
    const [low, high] = await openAnswers([
      buildAnswer('low', { summary: buildSummary(5.5) }),
      buildAnswer('high', { summary: buildSummary(6) }),
    ])
    server.use(
      http.put('*/v1/attempt/:id/share', async ({ params, request }) => {
        shared(params.id, await request.json())
        answers = [buildAnswer('high', { isPublic: true })]
        return ok(answers[0])
      }),
    )
    expect(
      within(low).queryByRole('button', { name: 'Đưa lên Bảng vàng' }),
    ).toBeNull()

    await userEvent.click(
      within(high).getByRole('button', { name: 'Đưa lên Bảng vàng' }),
    )
    expect(shared).not.toHaveBeenCalled()
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Đưa lên',
      }),
    )

    expect(
      await screen.findByRole('button', {
        name: 'Đang ở Bảng vàng, gỡ xuống',
      }),
    ).toBeInTheDocument()
    expect(shared).toHaveBeenCalledWith('high', { isPublic: true })
  })

  it('tells what happened to an answer without a score', async () => {
    const [scoring, failed, estimated] = await openAnswers([
      buildAnswer('a', { status: 'SCORING', summary: undefined }),
      buildAnswer('b', {
        status: 'FAILED',
        summary: undefined,
        failure: { stage: 'JUDGE', code: 'JOB_LOST', at: '' },
        refundedAt: '2026-12-20T03:25:00.000Z',
      }),
      buildAnswer('c', { summary: buildSummary(1, { estimated: true }) }),
    ])

    expect(within(scoring).getByText('Đang chấm')).toBeInTheDocument()
    expect(within(failed).getByText('Lỗi, đã hoàn')).toBeInTheDocument()
    expect(
      within(failed).getByText(messages.practice.failure.refunded),
    ).toBeInTheDocument()
    expect(within(estimated).getByText(/^Ước tính/)).toBeInTheDocument()
    expect(
      within(estimated).getByRole('link', { name: 'Xem lại' }),
    ).toHaveAttribute('href', '/practice/link-1/answer/c')
  })
})

describe('LeaderboardTab', () => {
  it('[AC14] opens an entry to the recording, the four scores and the transcript', async () => {
    openPage()
    server.use(
      http.get('*/v1/attempt/leaderboard', () =>
        ok([
          {
            id: 'top-1',
            audioUrl: 'https://cdn.test/top.mp3',
            transcript: 'I cook every weekend.',
            scores: buildSummary(6.5),
            user: { id: 'u1', fullName: 'Minh Anh' },
            createdAt: '2026-12-20T03:20:00.000Z',
          },
        ]),
      ),
    )

    await userEvent.click(await screen.findByRole('tab', { name: 'Bảng vàng' }))
    await userEvent.click(
      await screen.findByRole('button', { name: /Minh Anh/ }),
    )

    expect(
      screen.getByRole('group', { name: 'Bài nói của Minh Anh' }),
    ).toBeInTheDocument()
    expect(screen.getByText('I cook every weekend.')).toBeInTheDocument()
    expect(screen.getAllByRole('term').map((term) => term.textContent)).toEqual(
      ['Trôi chảy và mạch lạc', 'Từ vựng', 'Ngữ pháp', 'Phát âm'],
    )
  })
})
