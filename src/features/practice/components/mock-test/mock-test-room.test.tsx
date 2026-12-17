import MockTestRoom from '@/features/practice/components/mock-test/mock-test-room'
import messages from '@/messages/vi.json'
import { act, render } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const MOCK_TEST_ID = 'test-1'

const mocks = vi.hoisted(() => ({
  handlers: new Map<string, (payload: unknown) => void>(),
  navigate: vi.fn(),
  stopRecording: vi.fn(() => Promise.resolve(new Blob())),
  toastError: vi.fn(),
}))

vi.mock('@/components/providers/socket-provider', () => ({
  useSocket: () => ({
    socket: {
      on: (event: string, handler: (payload: unknown) => void) =>
        mocks.handlers.set(event, handler),
      off: (event: string) => mocks.handlers.delete(event),
    },
  }),
}))

vi.mock('@/hooks', () => ({
  useNavigate: () => mocks.navigate,
  useRecorder: () => ({
    analyser: null,
    recordingSeconds: 0,
    isRecording: true,
    startRecording: vi.fn(),
    stopRecording: mocks.stopRecording,
  }),
}))

vi.mock('@/features/practice/hooks/use-mock-test-session', () => ({
  useMockTestSession: () => ({
    state: 'examiner_speaking',
    questionData: {
      question: { id: 'q1', part: 1 },
      questionIndex: 0,
      totalQuestions: 3,
      mode: 'mock_p1',
    },
    prepSeconds: 0,
    submitAttempt: vi.fn(),
    replayQuestion: vi.fn(),
    hasReplayed: false,
    isReplayingQuestion: false,
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  }),
}))

vi.mock('next/navigation', () => ({
  useParams: () => ({ mockTestId: MOCK_TEST_ID }),
}))

vi.mock('@/i18n/navigation', () => ({
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
  usePathname: () => '/mock-test',
}))

vi.mock('sonner', () => ({ toast: { error: mocks.toastError } }))

function renderRoom() {
  sessionStorage.setItem(`mock_${MOCK_TEST_ID}_entered`, 'true')
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <MockTestRoom />
    </NextIntlClientProvider>,
  )
}

describe('MockTestRoom', () => {
  beforeEach(() => {
    mocks.handlers.clear()
    mocks.navigate.mockClear()
    mocks.stopRecording.mockClear()
    mocks.toastError.mockClear()
  })

  it('[AC18] stops the recording, tells the learner and opens the result when its test fails', () => {
    renderRoom()

    act(() => {
      mocks.handlers.get('mock-test:updated')?.({
        mockTestId: MOCK_TEST_ID,
        status: 'FAILED',
      })
    })

    expect(mocks.stopRecording).toHaveBeenCalledTimes(1)
    expect(mocks.toastError).toHaveBeenCalledWith(
      messages.mock_test.room.stopped_by_failure,
    )
    expect(mocks.navigate).toHaveBeenCalledWith(
      `/mock-test/${MOCK_TEST_ID}/result`,
    )
  })

  it('[AC18] ignores an update of another test and a status that is not FAILED', () => {
    renderRoom()

    act(() => {
      mocks.handlers.get('mock-test:updated')?.({
        mockTestId: 'other',
        status: 'FAILED',
      })
      mocks.handlers.get('mock-test:updated')?.({
        mockTestId: MOCK_TEST_ID,
        status: 'PROCESSING',
      })
    })

    expect(mocks.stopRecording).not.toHaveBeenCalled()
    expect(mocks.navigate).not.toHaveBeenCalled()
  })
})
