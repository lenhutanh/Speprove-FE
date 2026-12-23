'use client'

import { AudioBar } from '@/components/shared/audio-player'
import { BandScore } from '@/components/shared/band-score'
import {
  CRITERIA,
  CRITERION_LABELS,
  type Criterion,
} from '@/features/learning-path/learning-path.constants'
import type {
  AttemptDetail,
  AttemptSummary,
} from '@/features/practice/attempt.type'
import { useAudio } from '@/hooks/use-audio'
import { Check, PenLine } from 'lucide-react'
import { RadioGroup } from 'radix-ui'
import { useCallback, useMemo, useState } from 'react'
import { segmentsOf, wordIndexAt, wordsOf, type Mark } from './answer-marks'
import { MarkDetail } from './mark-detail'
import { MarkedTranscript } from './marked-transcript'

interface AnswerReviewProps {
  detail: AttemptDetail
  /** The scores of the answer before this one, to compare with */
  previous?: AttemptSummary
}

/** A scored answer: four criteria, the recording with its transcript, what to change and what to keep. */
export function AnswerReview({ detail, previous }: AnswerReviewProps) {
  const { id, audioUrl, summary, evaluation } = detail
  const [criterion, setCriterion] = useState<Criterion>('fluency')
  const audio = useAudio({ url: audioUrl })

  const words = useMemo(() => wordsOf(detail), [detail])
  const segments = useMemo(
    () => segmentsOf(criterion, detail),
    [criterion, detail],
  )
  const hasMarks = segments.some(({ mark }) => mark)
  const isUnderWay = audio.isPlaying || audio.time > 0
  const renderDetail = useCallback(
    (mark: Mark) => (
      <MarkDetail mark={mark} attemptId={id} audioUrl={audioUrl} />
    ),
    [id, audioUrl],
  )

  return (
    <div className='space-y-8'>
      <RadioGroup.Root
        value={criterion}
        onValueChange={(value) => setCriterion(value as Criterion)}
        aria-label='Bốn tiêu chí'
        className='grid grid-cols-2 gap-3 lg:grid-cols-4'
      >
        {CRITERIA.map((key) => (
          <RadioGroup.Item
            key={key}
            value={key}
            className='bg-card data-[state=checked]:bg-mint data-[state=checked]:ring-primary flex cursor-pointer flex-col items-start gap-0.5 rounded-xl border p-4 text-left data-[state=checked]:border-transparent data-[state=checked]:ring-2'
          >
            <BandScore value={summary?.[key]} className='text-[22px]' />
            <span className='font-semibold'>{CRITERION_LABELS[key]}</span>
            {previous && (
              <span className='text-muted-foreground text-sm'>
                Lần trước {previous[key]?.toFixed(1) ?? '–'}
              </span>
            )}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>

      <section className='bg-card space-y-5 rounded-xl border p-5 sm:p-6'>
        <h2 className='text-xl font-bold'>Bạn đã nói</h2>
        {audioUrl && <AudioBar audio={audio} label='Bài nói của bạn' />}
        <div className='text-muted-foreground flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm'>
          <p>
            {hasMarks
              ? 'Bấm vào chữ được tô để xem chi tiết.'
              : 'Không có chỗ nào cần tô ở tiêu chí này.'}
          </p>
          {hasMarks && (
            <p className='text-foreground flex gap-4'>
              <span className='flex items-center gap-1.5'>
                <span aria-hidden className='bg-sun h-4 w-6 rounded' />
                Lỗi nhẹ
              </span>
              <span className='flex items-center gap-1.5'>
                <span
                  aria-hidden
                  className='bg-rose border-rose-foreground h-4 w-6 rounded border-b-2'
                />
                Lỗi nặng
              </span>
            </p>
          )}
        </div>
        <MarkedTranscript
          key={criterion}
          segments={segments}
          playingIndex={isUnderWay ? wordIndexAt(words, audio.time) : undefined}
          renderDetail={renderDetail}
        />
      </section>

      <div className='grid gap-6 md:grid-cols-2'>
        <Remarks
          title='Nên sửa'
          icon={<PenLine />}
          items={evaluation?.[criterion]?.limitations}
        />
        <Remarks
          title='Làm tốt rồi'
          icon={<Check />}
          items={evaluation?.[criterion]?.strengths}
        />
      </div>
    </div>
  )
}

function Remarks({
  title,
  icon,
  items,
}: {
  title: string
  icon: React.ReactNode
  items?: string[] | null
}) {
  if (!items?.length) return null

  return (
    <section className='space-y-3'>
      <h2 className='text-lg font-bold'>{title}</h2>
      <ul className='[&_svg]:text-primary space-y-2.5 [&_svg]:mt-1 [&_svg]:size-4 [&_svg]:shrink-0'>
        {items.map((item) => (
          <li key={item} className='flex gap-2.5'>
            {icon}
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}
