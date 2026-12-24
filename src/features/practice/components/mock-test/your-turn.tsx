'use client'

import { RecordButton } from '@/components/shared/recorder'
import { Button } from '@/components/ui/button'
import type { CurrentQuestion } from '@/features/practice/mock-test.type'
import { isMarked, setMark } from '@/features/practice/round-marks'
import { useCountdown } from '@/hooks'
import { useAudio } from '@/hooks/use-audio'
import { Volume2 } from 'lucide-react'
import { useState } from 'react'

const WAIT_SECONDS = 3

interface YourTurnProps {
  mockTestId: string
  question: CurrentQuestion
  onSpeak: () => void
}

/** A breath between the question and the answer, with one more chance to hear it. */
export function YourTurn({ mockTestId, question, onSpeak }: YourTurnProps) {
  const [hasReplayed, setHasReplayed] = useState(() =>
    isMarked(mockTestId, 'replayed', question.id),
  )
  const replay = useAudio({
    url: question.audioUrl ?? undefined,
    onEnded: () => {
      setMark(mockTestId, 'replayed', question.id)
      setHasReplayed(true)
    },
  })
  const { remaining } = useCountdown(
    replay.isPlaying ? 0 : WAIT_SECONDS,
    onSpeak,
  )

  return (
    <section className='flex flex-col items-center gap-5 text-center'>
      <h1 className='text-2xl font-bold sm:text-3xl'>Tới lượt bạn</h1>
      <RecordButton
        isRecording={false}
        analyser={null}
        onStart={onSpeak}
        onStop={onSpeak}
        hint={
          replay.isPlaying
            ? 'Đang đọc lại câu hỏi.'
            : `Tự thu sau ${remaining} giây, hoặc bấm để nói luôn.`
        }
      />
      {!hasReplayed && replay.canPlay && (
        <>
          <Button
            size='xl'
            variant='outline'
            onClick={() => void replay.toggle()}
            disabled={replay.isPlaying}
          >
            <Volume2 />
            Nghe lại câu hỏi
          </Button>
          <p className='text-muted-foreground text-[15px]'>
            Mỗi câu nghe lại được một lần.
          </p>
        </>
      )}
    </section>
  )
}
