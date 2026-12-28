'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import { BandScore } from '@/components/shared/band-score'
import { Credit } from '@/components/shared/credit'
import { RecordButton } from '@/components/shared/recorder'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { WELCOME_CREDITS } from '@/features/billing/pricing.constants'
import RepeatHint from '@/features/learning-path/components/practice/repeat-hint'
import { repeatHintOf } from '@/features/learning-path/learning-path.util'
import { usePathTask } from '@/features/learning-path/use-path-task'
import {
  ATTEMPT_STATUS,
  MIN_RECORDING_SECONDS,
} from '@/features/practice/attempt.constants'
import {
  useAttemptQuery,
  useAttemptStages,
} from '@/features/practice/attempt.query'
import type { AttemptListItem } from '@/features/practice/attempt.type'
import { StageSteps } from '@/features/practice/components/practice/stage-steps'
import {
  NoteTextarea,
  PreparationTime,
} from '@/features/practice/components/preparation'
import { useAnswerRecording } from '@/features/practice/hooks/use-answer-recording'
import {
  RECORDING_TROUBLES,
  type RecordingTrouble,
} from '@/features/practice/recording-trouble.constants'
import { useAuth } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import route from '@/routes'
import type { ForecastQuestionType } from '@/types'
import { CircleAlert, RotateCcw, Send, Timer } from 'lucide-react'
import { useState } from 'react'

const CUE_CARD_PART = 2

interface RecorderPanelProps {
  question: ForecastQuestionType
  cost?: number
  answers?: AttemptListItem[]
  answerHref: (attemptId: string) => string
  /** The answer that was just sent. Null once the learner speaks again */
  sentId: string | null
  onSentChange: (attemptId: string | null) => void
  onShortOfCredit: () => void
}

/** The bottom of the practice page: one thing to do at a time. */
export function RecorderPanel({
  question,
  cost,
  answers,
  answerHref,
  sentId,
  onSentChange,
  onShortOfCredit,
}: RecorderPanelProps) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const [isPreparing, setIsPreparing] = useState(false)
  const [note, setNote] = useCardNote(question.questionId)
  const sent = answers?.find(({ id }) => id === sentId)

  const recording = useAnswerRecording({
    target: {
      questionId: question.questionId,
      forecastId: question.forecast.id,
    },
    part: question.part,
    onSent: onSentChange,
    onShortOfCredit,
  })
  const start = () => {
    if (user && cost !== undefined && user.balance < cost) {
      onShortOfCredit()
      return
    }
    setIsPreparing(false)
    onSentChange(null)
    void recording.start()
  }

  const content = () => {
    if (isLoading) return null
    if (!isAuthenticated) return <GuestInvitation />
    if (sentId && sent?.status === ATTEMPT_STATUS.FAILED) {
      return <Trouble kind='scoring_failed' onAction={start} />
    }
    if (sentId && sent?.status === ATTEMPT_STATUS.DONE) {
      return (
        <ScoredAnswer
          answer={sent}
          href={answerHref(sent.id)}
          cost={cost}
          onAgain={start}
        />
      )
    }
    if (sentId) return <ScoringProgress attemptId={sentId} />
    if (recording.trouble) {
      return (
        <Trouble
          kind={recording.trouble}
          isBusy={recording.isSending}
          onAction={
            recording.trouble === 'not_sent'
              ? () => void recording.send()
              : start
          }
        />
      )
    }
    if (recording.recordingUrl) {
      return (
        <RecordedAnswer
          url={recording.recordingUrl}
          isSending={recording.isSending}
          onAgain={start}
          onSend={() => void recording.send()}
        />
      )
    }
    if (isPreparing) {
      return (
        <Preparation
          note={note}
          onNote={setNote}
          onSpeak={start}
          onOver={() => setIsPreparing(false)}
        />
      )
    }
    const canPrepare = question.part === CUE_CARD_PART && !recording.isRecording
    return (
      <div className='flex w-full max-w-130 flex-col items-center gap-4'>
        {question.part === CUE_CARD_PART && note && (
          <p className='bg-muted max-h-24 w-full overflow-y-auto rounded-xl px-4 py-3 whitespace-pre-line'>
            {note}
          </p>
        )}
        <RecordButton
          isRecording={recording.isRecording}
          analyser={recording.analyser}
          secondsLeft={recording.secondsLeft}
          onStart={start}
          onStop={() => void recording.finish()}
          hint={
            recording.isRecording
              ? 'Đang nghe bạn nói. Nói xong thì bấm để dừng.'
              : `Bấm để nói, từ ${MIN_RECORDING_SECONDS} đến ${recording.maxSeconds} giây.`
          }
        />
        {canPrepare && (
          <Button
            variant='outline'
            size='touch'
            onClick={() => setIsPreparing(true)}
          >
            <Timer />
            Chuẩn bị 1 phút trước
          </Button>
        )}
      </div>
    )
  }

  return (
    <section
      aria-label='Ghi âm câu trả lời'
      aria-live='polite'
      className='bg-card grid min-h-40 shrink-0 place-items-center border-t px-4 py-4 sm:min-h-48 sm:px-6'
    >
      {content()}
    </section>
  )
}

/** Kept for the tab only: it helps to speak and is not part of the answer. */
function useCardNote(questionId: string) {
  const key = `practice_note_${questionId}`
  const [note, setNote] = useState(() => sessionStorage.getItem(key) ?? '')
  const save = (text: string) => {
    setNote(text)
    sessionStorage.setItem(key, text)
  }
  return [note, save] as const
}

/** The recording does not start by itself here: an answer is paid for. */
function Preparation({
  note,
  onNote,
  onSpeak,
  onOver,
}: {
  note: string
  onNote: (text: string) => void
  onSpeak: () => void
  onOver: () => void
}) {
  return (
    <div className='grid w-full max-w-190 items-center gap-4 sm:grid-cols-[1fr_auto] sm:gap-8'>
      <NoteTextarea
        aria-label='Ghi chú của bạn'
        value={note}
        onChange={(event) => onNote(event.target.value)}
        className='min-h-28'
      />
      <PreparationTime skipLabel='Nói luôn' onSkip={onSpeak} onOver={onOver}>
        để chuẩn bị
      </PreparationTime>
    </div>
  )
}

function GuestInvitation() {
  const pathname = usePathname()

  return (
    <div className='flex max-w-md flex-col items-center gap-4 text-center'>
      <p className='text-pretty'>
        Có tài khoản là ghi âm và được chấm ngay. Mình tặng bạn{' '}
        <Credit amount={WELCOME_CREDITS} className='font-semibold' /> để bắt
        đầu.
      </p>
      <div className='flex flex-wrap justify-center gap-3'>
        <Button asChild size='xl'>
          <Link href={route.register}>Tạo tài khoản</Link>
        </Button>
        <Button asChild size='xl' variant='outline'>
          <Link
            href={`${route.login}?returnUrl=${encodeURIComponent(pathname)}`}
          >
            Đăng nhập
          </Link>
        </Button>
      </div>
    </div>
  )
}

function RecordedAnswer({
  url,
  isSending,
  onAgain,
  onSend,
}: {
  url: string
  isSending: boolean
  onAgain: () => void
  onSend: () => void
}) {
  return (
    <div className='flex w-full max-w-130 flex-col items-center gap-4'>
      <AudioPlayer url={url} label='Bản thu của bạn' />
      <div className='flex flex-wrap justify-center gap-3'>
        <Button
          size='xl'
          variant='outline'
          onClick={onAgain}
          disabled={isSending}
        >
          <RotateCcw />
          Nói lại
        </Button>
        <Button size='xl' onClick={onSend} disabled={isSending}>
          {isSending ? <Spinner /> : <Send />}
          {isSending ? 'Đang gửi' : 'Gửi chấm'}
        </Button>
      </div>
    </div>
  )
}

function ScoringProgress({ attemptId }: { attemptId: string }) {
  return (
    <div className='flex flex-col items-center gap-4'>
      <StageSteps stages={useAttemptStages(attemptId)} />
      <p className='text-muted-foreground text-center text-sm'>
        Thường mất 1 đến 2 phút, bạn cứ làm việc khác.
      </p>
    </div>
  )
}

function ScoredAnswer({
  answer,
  href,
  cost,
  onAgain,
}: {
  answer: AttemptListItem
  href: string
  cost?: number
  onAgain: () => void
}) {
  const { isFromPath, path } = usePathTask()
  const detail = useAttemptQuery(answer.id).data?.data
  const hint = isFromPath && path && detail ? repeatHintOf(detail, path) : null

  return (
    <div className='flex w-full max-w-130 flex-col items-center gap-4'>
      <p className='flex items-center gap-3 text-lg font-semibold'>
        Chấm xong rồi
        <BandScore value={answer.summary?.overall} className='text-3xl' />
      </p>
      {hint && <RepeatHint hint={hint} />}
      <div className='flex flex-wrap justify-center gap-3'>
        <Button size='xl' variant='outline' onClick={onAgain}>
          <RotateCcw />
          Nói lại {cost !== undefined && <Credit amount={cost} />}
        </Button>
        <Button asChild size='xl'>
          <Link href={href}>Xem kết quả</Link>
        </Button>
      </div>
    </div>
  )
}

function Trouble({
  kind,
  isBusy = false,
  onAction,
}: {
  kind: RecordingTrouble
  isBusy?: boolean
  onAction: () => void
}) {
  const { title, text, action } = RECORDING_TROUBLES[kind]
  const isRefused = kind === 'no_speech' || kind === 'unreadable'

  return (
    <div className='flex w-full max-w-130 flex-col items-center gap-4'>
      <Alert variant='warning'>
        <CircleAlert />
        <AlertTitle className='text-base font-bold'>{title}</AlertTitle>
        <AlertDescription className='text-[15px]'>
          {text}
          {isRefused && ' Câu này chưa trừ credit.'}
        </AlertDescription>
      </Alert>
      <Button size='xl' onClick={onAction} disabled={isBusy}>
        {isBusy && <Spinner />}
        {action}
      </Button>
    </div>
  )
}
