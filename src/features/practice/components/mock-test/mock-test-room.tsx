'use client'

import { useSocket } from '@/components/providers/socket-provider'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { ResultMessage } from '@/components/shared/result-message'
import { WorkspaceBar } from '@/components/shared/workspace-bar'
import { Button } from '@/components/ui/button'
import { SOCKET_EVENTS } from '@/constants'
import { QuestionRound } from '@/features/practice/components/mock-test/question-round'
import { RoomCheck } from '@/features/practice/components/mock-test/room-check'
import {
  ConnectionLost,
  Waiting,
} from '@/features/practice/components/mock-test/room-messages'
import { TestEnd } from '@/features/practice/components/mock-test/test-end'
import {
  ANSWERABLE_MOCK_TEST_STATUSES,
  MOCK_TEST_STATUS,
} from '@/features/practice/mock-test.constants'
import {
  mockTestKeys,
  useGetCurrentQuestionQuery,
  useMockTestQuery,
} from '@/features/practice/mock-test.query'
import {
  isExpired,
  isLevelTest,
  testName,
} from '@/features/practice/mock-test.util'
import { clearMarks } from '@/features/practice/round-marks'
import { useNavigate } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { useQueryClient } from '@tanstack/react-query'
import { Clock, CloudOff } from 'lucide-react'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

export default function MockTestRoom() {
  const { mockTestId } = useParams<{ mockTestId: string }>()
  const navigate = useNavigate()
  const { socket } = useSocket()
  const queryClient = useQueryClient()
  const [hasEntered, setHasEntered] = useState(false)
  const [isRetrying, setIsRetrying] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)

  // The result page may have left it as it was before the scoring
  const details = useMockTestQuery(mockTestId, { refetchOnMount: 'always' })
  const test = details.data?.data
  const isRetry = test?.status === MOCK_TEST_STATUS.RETRY
  const exitTo = isLevelTest(test?.type) ? route.learningPath : route.mockTest

  const current = useGetCurrentQuestionQuery(mockTestId, {
    enabled: hasEntered,
  })
  const round = current.data?.data

  useEffect(() => {
    if (!socket) return

    const onUpdate = (update: { mockTestId?: string; status?: string }) => {
      if (update.mockTestId !== mockTestId) return
      if (update.status === MOCK_TEST_STATUS.RETRY) {
        setHasEntered(false)
        void queryClient.invalidateQueries({
          queryKey: mockTestKeys.detail(mockTestId),
        })
      }
      if (update.status !== MOCK_TEST_STATUS.FAILED) return
      toast.error(
        'Bài thi đã dừng vì lỗi hệ thống. Credit đã về lại tài khoản của bạn.',
      )
      navigate(`${route.mockTest}/${mockTestId}/result`)
    }

    socket.on(SOCKET_EVENTS.MOCK_TEST_UPDATED, onUpdate)
    return () => {
      socket.off(SOCKET_EVENTS.MOCK_TEST_UPDATED, onUpdate)
    }
  }, [socket, mockTestId, navigate, queryClient])

  const enter = () => {
    if (isRetry) {
      clearMarks(mockTestId)
      // Still "finished" from before the scoring
      queryClient.removeQueries({
        queryKey: mockTestKeys.currentQuestion(mockTestId),
      })
    }
    setIsRetrying(isRetry)
    setHasEntered(true)
  }

  const leaveLink = (
    <Button asChild size='xl' variant='outline'>
      <Link href={exitTo}>Để lúc khác làm tiếp</Link>
    </Button>
  )

  const content = () => {
    const failed = details.isError ? details : current.isError ? current : null
    if (failed) {
      return (
        <ResultMessage
          icon={<CloudOff />}
          tone='warning'
          title={
            details.isError ? 'Chưa mở được bài thi' : 'Chưa tải được câu hỏi'
          }
          description='Mạng đang chậm hoặc bị mất. Những câu đã nộp vẫn còn nguyên.'
          actions={
            <>
              <Button
                size='xl'
                onClick={() => void failed.refetch()}
                disabled={failed.isFetching}
              >
                Thử lại
              </Button>
              {leaveLink}
            </>
          }
        />
      )
    }
    if (!test) return <Waiting text='Đang mở phòng thi' />
    if (!hasEntered && isExpired(test)) {
      return (
        <ResultMessage
          icon={<Clock />}
          tone='warning'
          title='Bài này đã quá 24 giờ'
          description='Lần này không tính là một lượt thi. Bài mới có câu hỏi mới và bạn không mất thêm credit.'
          actions={
            <Button asChild size='xl'>
              <Link href={exitTo}>Về lộ trình</Link>
            </Button>
          }
        />
      )
    }
    if (!hasEntered) {
      return ANSWERABLE_MOCK_TEST_STATUSES.includes(test.status) ? (
        <RoomCheck test={test} onEnter={enter} />
      ) : (
        <TestEnd mockTestId={mockTestId} />
      )
    }
    if (current.isPaused) {
      return (
        <ConnectionLost
          description='Những câu đã nộp vẫn còn. Có mạng lại là bài thi tự đi tiếp từ câu đang dở.'
          actions={leaveLink}
        />
      )
    }
    if (!round) return <Waiting text='Đang tải câu hỏi' />
    if (round.isFinished) {
      return <TestEnd mockTestId={mockTestId} closing={round.instruction} />
    }
    return (
      <QuestionRound
        key={round.question.id}
        mockTestId={mockTestId}
        order={round.questionIndex + 1}
        question={round.question}
        instruction={round.instruction}
        onSent={() => void current.refetch()}
        onReload={() => current.refetch()}
      />
    )
  }

  const isAnswering = Boolean(
    round && !round.isFinished && !current.isError && !current.isPaused,
  )

  return (
    <div className='flex min-h-dvh flex-col'>
      <WorkspaceBar
        backHref={exitTo}
        backLabel='Rời phòng thi'
        onBack={(event) => {
          if (!isAnswering) return
          event.preventDefault()
          setIsLeaving(true)
        }}
        action={
          test &&
          round &&
          (round.isFinished
            ? `Đủ ${test.totalQuestions} câu`
            : isRetrying
              ? `Thu lại câu ${round.questionIndex + 1}`
              : `Câu ${round.questionIndex + 1} trên ${test.totalQuestions}`)
        }
      >
        <strong className='truncate'>{test && testName(test.type)}</strong>
      </WorkspaceBar>

      <main className='mx-auto flex w-full max-w-270 flex-1 flex-col justify-center gap-7 px-4 py-6 sm:py-8'>
        {content()}
      </main>

      <ConfirmDialog
        open={isLeaving}
        onOpenChange={setIsLeaving}
        title='Rời phòng thi?'
        description='Những câu đã nộp vẫn được giữ, bạn vào lại làm tiếp được. Câu đang nói dở thì chưa lưu.'
        cancelLabel='Thi tiếp'
        confirmLabel='Rời phòng'
        onConfirm={() => navigate(exitTo)}
      />
    </div>
  )
}
