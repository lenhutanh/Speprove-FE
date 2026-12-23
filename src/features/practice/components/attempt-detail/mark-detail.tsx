'use client'

import { SoundButton } from '@/components/shared/audio-player'
import { useGetWordAudioQuery } from '@/features/practice/attempt.query'
import type { AttemptWordAssessment } from '@/features/practice/attempt.type'
import { useAppPreference } from '@/store'
import { ArrowRight } from 'lucide-react'
import type { Mark } from './answer-marks'

interface MarkDetailProps {
  mark: Mark
  attemptId: string
  audioUrl?: string
}

/** Why a piece of the transcript is marked, and how to say it better. */
export function MarkDetail({ mark, attemptId, audioUrl }: MarkDetailProps) {
  switch (mark.kind) {
    case 'sound':
      return (
        <SoundDetail
          word={mark.word}
          attemptId={attemptId}
          audioUrl={audioUrl}
        />
      )
    case 'pause':
      return (
        <div className='space-y-1'>
          <p className='font-bold'>
            Dừng {mark.pause.duration.toFixed(1)} giây
          </p>
          <p className='text-muted-foreground text-sm'>
            Cần nghĩ thì nói “well” hoặc “let me think” để câu không bị đứt.
          </p>
        </div>
      )
    case 'wording': {
      const { correction, suggestion, reason } = mark.issue
      const better = correction ?? suggestion
      return (
        <div className='space-y-2'>
          {better && (
            <p lang='en' className='flex flex-wrap items-center gap-x-2'>
              <s className='text-muted-foreground'>{mark.said}</s>
              <ArrowRight className='size-4' aria-label='sửa thành' />
              <strong className='text-primary'>{better}</strong>
            </p>
          )}
          {reason && <p className='text-sm'>{reason}</p>}
        </div>
      )
    }
  }
}

function SoundDetail({
  word: { word, wordIndex, accuracyScore, expectedIpa, spokenIpa, ...times },
  attemptId,
  audioUrl,
}: {
  word: AttemptWordAssessment
  attemptId: string
  audioUrl?: string
}) {
  const { voiceId } = useAppPreference()
  const { data, isLoading } = useGetWordAudioQuery({
    id: attemptId,
    enabled: Boolean(voiceId),
    params: { wordIndex, voiceId: voiceId ?? '' },
  })
  const { startTime, endTime } = times

  return (
    <div className='space-y-1'>
      <p className='flex items-baseline justify-between gap-3'>
        <strong lang='en' className='text-lg'>
          {word}
        </strong>
        {accuracyScore !== undefined && (
          <span className='text-muted-foreground text-sm'>
            {Math.round(accuracyScore)} trên 100
          </span>
        )}
      </p>
      {expectedIpa && (
        <p className='flex items-center justify-between gap-2'>
          <span>
            Nên đọc <strong className='text-primary'>/{expectedIpa}/</strong>
          </span>
          <SoundButton
            label={`Nghe mẫu từ ${word}`}
            url={data?.data.audioUrl}
            loading={isLoading}
            className='size-11'
          />
        </p>
      )}
      {spokenIpa && (
        <p className='flex items-center justify-between gap-2'>
          <span>
            Bạn đọc <strong>/{spokenIpa}/</strong>
          </span>
          {audioUrl && startTime !== undefined && endTime !== undefined && (
            <SoundButton
              label={`Nghe bạn đọc từ ${word}`}
              url={audioUrl}
              startTime={startTime}
              endTime={endTime}
              className='size-11'
            />
          )}
        </p>
      )}
    </div>
  )
}
