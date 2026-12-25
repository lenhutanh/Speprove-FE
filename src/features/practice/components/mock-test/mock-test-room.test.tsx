import { ErrorCodes, formatCountdown } from '@/constants'
import { SPEAKING_TIME } from '@/features/practice/attempt.constants'
import MockTestRoom from '@/features/practice/components/mock-test/mock-test-room'
import type { CurrentQuestion } from '@/features/practice/mock-test.type'
import messages from '@/messages/vi.json'
import { FakeAudio, openedSounds } from '@/testing/fake-audio'
import { buildFakeRecorder } from '@/testing/fake-recorder'
import { buildAnswer } from '@/testing/fixtures/attempt'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const MOCK_TEST_ID = 'test-1'

const mocks = vi.hoisted(() => ({
  onUpdate: undefined as ((payload: unknown) => void) | undefined,
  navigate: vi.fn(),
  recorder: {} as Record<string, unknown>,
  upload: vi.fn(),
  toastError: vi.fn(),
}))

vi.mock('@/components/providers/socket-provider', () => {
  const socket = {
    on: (_: string, listener: (payload: unknown) => void) => {
      mocks.onUpdate = listener
    },
    off: () => {},
  }
  return { useSocket: () => ({ socket }) }
})
vi.mock('@/hooks', async () => ({
  useCountdown: (await import('@/hooks/use-countdown')).default,
  useDebounce: (value: unknown) => value,
  useNavigate: () => mocks.navigate,
  useRecorder: () => mocks.recorder,
}))
vi.mock('@/queries/file.query', () => ({
  useUploadFileMutation: () => ({ mutateAsync: mocks.upload, isPaused: false }),
}))
vi.mock('@/components/shared/sound-check', () => ({
  MicrophoneCheck: () => null,
}))
vi.mock('next/navigation', () => ({
  useParams: () => ({ mockTestId: MOCK_TEST_ID }),
}))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return { ...mockNavigation, usePathname: () => '/mock-test' }
})
vi.mock('sonner', () => ({ toast: { error: mocks.toastError } }))

const ok = (data?: unknown) => HttpResponse.json({ success: true, data })

const spoken = (id: string): CurrentQuestion => ({
  id,
  part: 1,
  content: `Question ${id}`,
  audioUrl: `https://cdn.test/${id}.mp3`,
})
const cueCard: CurrentQuestion = {
  id: 'card',
  part: 2,
  content: 'Describe a trip',
  bulletPoints: ['Where you went'],
  audioUrl: 'https://cdn.test/card.mp3',
  note: 'Da Lat',
}

interface RoomOptions {
  type?: string
  status?: string
  questions?: CurrentQuestion[]
  /** The place of the first question in the test */
  firstIndex?: number
  expiresAt?: string
  onAnswer?: (body: Record<string, string>, key: string | null) => Response
  onNote?: (body: unknown) => void
}

/** The server answers with the next question after each answer it takes. */
function openRoom({
  type = 'mock_p1',
  status = 'IN_PROGRESS',
  questions = [spoken('q1'), spoken('q2')],
  onAnswer = () => ok(buildAnswer('answer-new')),
  onNote,
  firstIndex = 0,
  expiresAt,
}: RoomOptions = {}) {
  let index = 0
  let current = status
  server.use(
    http.get('*/v1/mock-test/:id', () =>
      ok({
        id: MOCK_TEST_ID,
        type,
        status: current,
        voiceId: 'v1',
        totalQuestions: 6,
        expiresAt,
      }),
    ),
    http.get('*/v1/mock-test/:id/current-question', () =>
      ok(
        index < questions.length
          ? {
              isFinished: false,
              instruction: null,
              questionIndex: firstIndex + index,
              question: questions[index],
            }
          : { isFinished: true, instruction: null, question: null },
      ),
    ),
    http.put('*/v1/mock-test/:id/note', async ({ request }) => {
      onNote?.(await request.json())
      return ok()
    }),
    http.post('*/v1/attempt', async ({ request }) => {
      const response = onAnswer(
        (await request.json()) as Record<string, string>,
        request.headers.get('Idempotency-Key'),
      )
      if (response.ok) index += 1
      return response
    }),
  )
  render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <MockTestRoom />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
  return {
    /** The scoring failed: the server asks for the first answer again */
    askAgain: () => {
      index = 0
      current = 'RETRY'
    },
  }
}

const press = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }))

/** Lets the examiner finish the sentence that is playing. */
async function hearOut(source: string) {
  await waitFor(() => expect(openedSounds.at(-1)?.source).toBe(source))
  act(() => openedSounds.at(-1)?.onended?.())
}

/** Speaks to the end of the given seconds and stops. */
async function answer(seconds: number, part = 1) {
  const from = Date.now()
  const now = vi.spyOn(Date, 'now').mockReturnValue(from)
  await press('Bắt đầu ghi âm')
  now.mockReturnValue(from + seconds * 1000)
  await waitFor(() =>
    expect(screen.getByRole('timer')).toHaveTextContent(
      formatCountdown(SPEAKING_TIME[part] - seconds),
    ),
  )
  await press('Dừng ghi âm')
  now.mockRestore()
}

describe('MockTestRoom', () => {
  beforeEach(() => {
    sessionStorage.clear()
    openedSounds.length = 0
    FakeAudio.isBlocked = false
    vi.stubGlobal('Audio', FakeAudio)
    mocks.recorder = buildFakeRecorder()
    mocks.navigate.mockClear()
    mocks.toastError.mockClear()
    mocks.upload.mockReset().mockResolvedValue({ fileId: 'file-1' })
  })

  it('[AC16] checks the sound first, then asks, records, sends and goes on', async () => {
    const sent: Record<string, string>[] = []
    openRoom({
      onAnswer: (body) => {
        sent.push(body)
        return ok(buildAnswer('answer-new'))
      },
    })

    expect(
      await screen.findByRole('heading', { name: 'Thử loa và micro' }),
    ).toBeInTheDocument()
    expect(openedSounds).toHaveLength(0)

    await press('Vào phòng thi')
    expect(await screen.findByText('Giám khảo đang nói')).toBeInTheDocument()
    expect(screen.queryByText('Question q1')).not.toBeInTheDocument()
    expect(screen.getByText('Câu 1 trên 6')).toBeInTheDocument()

    await hearOut('https://cdn.test/q1.mp3')
    await answer(12)

    await hearOut('https://cdn.test/q2.mp3')
    expect(sent).toEqual([
      { questionId: 'q1', mockTestId: MOCK_TEST_ID, audioFileId: 'file-1' },
    ])
    await answer(12)

    expect(await screen.findByText('Bạn thi xong rồi!')).toBeInTheDocument()
    expect(screen.getByText('Đủ 6 câu')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Xem kết quả' })).toHaveAttribute(
      'href',
      `/mock-test/${MOCK_TEST_ID}/result`,
    )
  })

  it('starts recording by itself after three seconds', async () => {
    openRoom()
    await press('Vào phòng thi')
    await hearOut('https://cdn.test/q1.mp3')
    expect(await screen.findByText(/Tự thu sau 3 giây/)).toBeInTheDocument()

    const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 3000)
    await waitFor(() =>
      expect(mocks.recorder.startRecording).toHaveBeenCalledTimes(1),
    )
    now.mockRestore()
  })

  it('reads a question again once', async () => {
    openRoom()
    await press('Vào phòng thi')
    await hearOut('https://cdn.test/q1.mp3')

    await press('Nghe lại câu hỏi')
    expect(screen.getByText('Đang đọc lại câu hỏi.')).toBeInTheDocument()
    act(() => openedSounds.at(-1)?.onended?.())

    expect(
      screen.queryByRole('button', { name: 'Nghe lại câu hỏi' }),
    ).not.toBeInTheDocument()
  })

  it('says so when the browser blocks the sound, and reads the question on a press', async () => {
    FakeAudio.isBlocked = true
    openRoom()
    await press('Vào phòng thi')

    expect(
      await screen.findByText('Chưa phát được câu hỏi'),
    ).toBeInTheDocument()

    FakeAudio.isBlocked = false
    await press('Nghe câu hỏi')
    expect(await screen.findByText('Giám khảo đang nói')).toBeInTheDocument()
  })

  it('[AC15] shows the kept note of a cue card and saves what is typed', async () => {
    const saved: unknown[] = []
    openRoom({
      type: 'mock_p2',
      questions: [cueCard],
      onNote: (body) => saved.push(body),
    })
    await press('Vào phòng thi')
    await hearOut('https://cdn.test/card.mp3')

    const note = await screen.findByLabelText('Ghi chú của bạn')
    expect(note).toHaveValue('Da Lat')
    await userEvent.type(note, ', bus')

    await waitFor(() =>
      expect(saved.at(-1)).toEqual({
        questionId: 'card',
        note: 'Da Lat, bus',
      }),
    )
    expect(await screen.findByText('Đã lưu')).toBeInTheDocument()

    await press('Mình sẵn sàng rồi')
    expect(screen.getByText('Describe a trip')).toBeInTheDocument()
    expect(note).toHaveAttribute('readonly')
  })

  it('[AC14] keeps an answer that was not sent, and sends the same one again', async () => {
    const keys: (string | null)[] = []
    openRoom({
      onAnswer: (_, key) => {
        keys.push(key)
        return keys.length === 1
          ? HttpResponse.json({ success: false }, { status: 500 })
          : ok(buildAnswer('answer-new'))
      },
    })
    await press('Vào phòng thi')
    await hearOut('https://cdn.test/q1.mp3')
    await answer(12)

    expect(await screen.findByText('Chưa nộp được câu 1')).toBeInTheDocument()
    await press('Gửi lại')

    expect(await screen.findByText('Giám khảo đang nói')).toBeInTheDocument()
    expect(keys[1]).toBe(keys[0])
    expect(mocks.upload).toHaveBeenCalledTimes(1)
  })

  it('[AC14] asks to speak again when nothing was heard or the answer is too short', async () => {
    openRoom({
      onAnswer: () =>
        HttpResponse.json(
          { success: false, errorCode: ErrorCodes.NO_SPEECH_DETECTED },
          { status: 400 },
        ),
    })
    await press('Vào phòng thi')
    await hearOut('https://cdn.test/q1.mp3')
    await answer(4)
    expect(await screen.findByText('Bài nói hơi ngắn')).toBeInTheDocument()
    expect(mocks.upload).not.toHaveBeenCalled()

    const from = Date.now()
    const now = vi.spyOn(Date, 'now').mockReturnValue(from)
    await press('Nói lại')
    now.mockReturnValue(from + 12_000)
    await waitFor(() =>
      expect(screen.getByRole('timer')).toHaveTextContent('00:18'),
    )
    await press('Dừng ghi âm')
    now.mockRestore()

    expect(
      await screen.findByText('Mình chưa nghe thấy bạn nói'),
    ).toBeInTheDocument()
  })

  it('asks before leaving in the middle of the test', async () => {
    openRoom()
    await press('Vào phòng thi')
    await screen.findByText('Giám khảo đang nói')

    await userEvent.click(screen.getByRole('link', { name: 'Rời phòng thi' }))
    expect(await screen.findByText('Rời phòng thi?')).toBeInTheDocument()
    await press('Rời phòng')

    expect(mocks.navigate).toHaveBeenCalledWith('/mock-test')
  })

  it('does not open a test that was already sent', async () => {
    openRoom({ status: 'PROCESSING' })

    expect(await screen.findByText('Bạn thi xong rồi!')).toBeInTheDocument()
  })

  it('[AC18] tells the learner of a test that failed and opens the result', async () => {
    openRoom()
    await screen.findByText('Thử loa và micro')

    act(() => {
      mocks.onUpdate?.({ mockTestId: 'other', status: 'FAILED' })
      mocks.onUpdate?.({ mockTestId: MOCK_TEST_ID, status: 'PROCESSING' })
    })
    expect(mocks.navigate).not.toHaveBeenCalled()

    act(() => mocks.onUpdate?.({ mockTestId: MOCK_TEST_ID, status: 'FAILED' }))
    expect(mocks.toastError).toHaveBeenCalledWith(
      expect.stringContaining('Credit đã về lại tài khoản'),
    )
    expect(mocks.navigate).toHaveBeenCalledWith(
      `/mock-test/${MOCK_TEST_ID}/result`,
    )
  })

  it('[learning-path-v2 AC33] goes straight to the answer that is recorded again', async () => {
    sessionStorage.setItem(`mock_${MOCK_TEST_ID}_heard`, 'q4')
    openRoom({
      type: 'mini',
      status: 'RETRY',
      questions: [spoken('q4')],
      firstIndex: 3,
    })

    expect(
      await screen.findByText(/Bạn chỉ thu lại mấy câu đó, miễn phí/),
    ).toBeInTheDocument()
    await press('Thu lại')

    expect(await screen.findByText('Giám khảo đang nói')).toBeInTheDocument()
    expect(screen.getByText('Thu lại câu 4')).toBeInTheDocument()
    await hearOut('https://cdn.test/q4.mp3')
    await answer(12)

    expect(await screen.findByText('Bạn thi xong rồi!')).toBeInTheDocument()
  })

  it('[learning-path-v2 AC33] asks at the end when an answer could not be scored', async () => {
    const room = openRoom({ type: 'mini', questions: [spoken('q1')] })
    await press('Vào phòng thi')
    await hearOut('https://cdn.test/q1.mp3')
    await answer(12)
    await screen.findByText('Bạn thi xong rồi!')

    room.askAgain()
    act(() => mocks.onUpdate?.({ mockTestId: MOCK_TEST_ID, status: 'RETRY' }))
    await press('Thu lại')

    expect(await screen.findByText('Thu lại câu 1')).toBeInTheDocument()
  })

  it('[learning-path-v2 AC31] does not open a milestone test after 24 hours', async () => {
    openRoom({ type: 'milestone', expiresAt: '2020-01-01T00:00:00.000Z' })

    expect(await screen.findByText('Bài này đã quá 24 giờ')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Vào phòng thi' })).toBeNull()
  })

  it('[learning-path AC8] says before a level test that it is free and how long it takes', async () => {
    openRoom({ type: 'placement' })

    expect(
      await screen.findByText(/Miễn phí, khoảng 7 phút, gồm 6 câu/),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Rời phòng thi' })).toHaveAttribute(
      'href',
      '/learning-path',
    )
  })
})
