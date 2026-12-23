'use client'

import { RecordButton } from '@/components/shared/recorder'
import { ResultMessage } from '@/components/shared/result-message'
import { Button } from '@/components/ui/button'
import { formatCountdown } from '@/constants'
import { CueCard } from '@/features/practice/components/mock-test/cue-card'
import { ExaminerSpeaking } from '@/features/practice/components/mock-test/examiner-speaking'
import {
  ConnectionLost,
  Waiting,
} from '@/features/practice/components/mock-test/room-messages'
import { YourTurn } from '@/features/practice/components/mock-test/your-turn'
import { useAnswerRecording } from '@/features/practice/hooks/use-answer-recording'
import { useCueCardNote } from '@/features/practice/hooks/use-cue-card-note'
import type { CurrentQuestion } from '@/features/practice/mock-test.type'
import { RECORDING_TROUBLES } from '@/features/practice/recording-trouble.constants'
import { isMarked, setMark } from '@/features/practice/round-marks'
import { useCountdown } from '@/hooks'
import { CircleAlert, VolumeX } from 'lucide-react'
import { useState } from 'react'

const PREPARE_SECONDS = 60

type Step = 'listen' | 'get-ready' | 'speak' | 'sent'

interface QuestionRoundProps {
  mockTestId: string
  /** Counted from 1 */
  order: number
  question: CurrentQuestion
  /** What the examiner says before the question */
  instruction: string | null
  onSent: () => void
  /** Reads the question from the server again, with fresh sounds */
  onReload: () => Promise<unknown>
}

/** One question of a test: hear it, get ready, answer it. */
export function QuestionRound({
  mockTestId,
  order,
  question,
  instruction,
  onSent,
  onReload,
}: QuestionRoundProps) {
  const isCueCard = question.part === 2
  const [step, setStep] = useState<Step>(() =>
    isMarked(mockTestId, 'heard', question.id) ? 'get-ready' : 'listen',
  )
  const [isSilent, setIsSilent] = useState(false)
  const note = useCueCardNote(mockTestId, question)
  const recording = useAnswerRecording({
    target: { questionId: question.id, mockTestId },
    part: question.part,
    sendsAtOnce: true,
    onSent: () => {
      setStep('sent')
      onSent()
    },
  })

  const getReady = () => {
    setMark(mockTestId, 'heard', question.id)
    setStep('get-ready')
  }
  const speak = () => {
    note.saveNow()
    setStep('speak')
    void recording.start()
  }

  if (step === 'listen') {
    // A cue card is also shown in writing, so the test goes on without the voice
    if (!isCueCard && (isSilent || !question.audioUrl)) {
      return (
        <ResultMessage
          icon={<VolumeX />}
          tone='warning'
          title='Chưa phát được câu hỏi'
          description='Trình duyệt chặn tiếng hoặc mạng đang chậm. Bấm để nghe giám khảo đọc.'
          actions={
            <Button
              size='xl'
              onClick={() => void onReload().then(() => setIsSilent(false))}
            >
              Nghe câu hỏi
            </Button>
          }
        />
      )
    }
    return (
      <ExaminerSpeaking
        sounds={[instruction, question.audioUrl].filter((url) => url !== null)}
        description={
          isCueCard
            ? 'Nghe xong, bạn có 1 phút để chuẩn bị với cue card.'
            : 'Nghe kỹ nhé, câu hỏi không hiện chữ. Bạn được nghe lại một lần.'
        }
        onDone={getReady}
        onFailed={isCueCard ? getReady : () => setIsSilent(true)}
        action={
          <Button size='xl' onClick={getReady}>
            {isCueCard ? 'Chuẩn bị luôn' : 'Trả lời'}
          </Button>
        }
      />
    )
  }

  if (step === 'sent') return <Waiting text='Đang chuẩn bị câu tiếp theo' />

  if (step === 'get-ready') {
    if (!isCueCard) {
      return (
        <YourTurn mockTestId={mockTestId} question={question} onSpeak={speak} />
      )
    }
    return (
      <>
        <CueCard question={question} note={note} isSpeaking={false} />
        <PreparationTime onOver={speak} />
      </>
    )
  }

  if (recording.isWaitingForNetwork) {
    return (
      <ConnectionLost description='Bản thu vẫn còn trên trang này, bạn đừng đóng trang nhé. Có mạng lại là mình nộp tiếp.' />
    )
  }
  if (recording.isSending) {
    return <Waiting text={`Đang nộp câu ${order}`} />
  }
  if (recording.trouble) {
    const isUnsent = recording.trouble === 'not_sent'
    const { title, text, action } = RECORDING_TROUBLES[recording.trouble]
    return (
      <ResultMessage
        icon={<CircleAlert />}
        tone='warning'
        title={isUnsent ? `Chưa nộp được câu ${order}` : title}
        description={text}
        actions={
          <>
            <Button
              size='xl'
              onClick={isUnsent ? () => void recording.send() : speak}
            >
              {action}
            </Button>
            {isUnsent && (
              <Button size='xl' variant='outline' onClick={speak}>
                Nói lại câu này
              </Button>
            )}
          </>
        }
      />
    )
  }

  return (
    <>
      {isCueCard && <CueCard question={question} note={note} isSpeaking />}
      <div className='max-md:bg-background max-md:sticky max-md:bottom-0 max-md:py-3'>
        <RecordButton
          isRecording={recording.isRecording}
          analyser={recording.analyser}
          secondsLeft={recording.secondsLeft}
          onStart={speak}
          onStop={() => void recording.finish()}
          hint={
            recording.isRecording
              ? 'Đang nghe bạn nói. Nói xong thì bấm để nộp câu này.'
              : 'Bấm để nói.'
          }
        />
      </div>
    </>
  )
}

function PreparationTime({ onOver }: { onOver: () => void }) {
  const { remaining } = useCountdown(PREPARE_SECONDS, onOver)

  return (
    <div className='max-md:bg-background flex flex-col items-center gap-3 text-center max-md:sticky max-md:bottom-0 max-md:py-3'>
      <strong role='timer' className='text-4xl tabular-nums sm:text-5xl'>
        {formatCountdown(remaining)}
      </strong>
      <p>để chuẩn bị, hết giờ thì tới lượt bạn nói</p>
      <Button size='xl' onClick={onOver}>
        Mình sẵn sàng rồi
      </Button>
    </div>
  )
}
