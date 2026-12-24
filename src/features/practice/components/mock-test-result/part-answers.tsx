'use client'

import { BandScore } from '@/components/shared/band-score'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { ATTEMPT_STATUS } from '@/features/practice/attempt.constants'
import type { AttemptListItem } from '@/features/practice/attempt.type'
import { ChevronRight, NotebookPen } from 'lucide-react'
import { useState } from 'react'

const FIRST_ROWS = 3

interface PartAnswersProps {
  part: number
  band?: number | null
  answers: AttemptListItem[]
  /** What the learner typed while preparing */
  note?: string
  onOpen: (answer: AttemptListItem) => void
}

/** The answers of one part, a few at first. */
export function PartAnswers({
  part,
  band,
  answers,
  note,
  onOpen,
}: PartAnswersProps) {
  const [showsAll, setShowsAll] = useState(false)
  const shown = showsAll ? answers : answers.slice(0, FIRST_ROWS)
  const hiddenCount = answers.length - shown.length

  return (
    <section className='bg-card rounded-xl border px-5 py-4 sm:px-6'>
      <div className='flex items-center justify-between pb-2.5 text-lg'>
        <h2 className='font-bold'>Part {part}</h2>
        <BandScore value={band} />
      </div>
      <ol>
        {shown.map((answer) => (
          <li key={answer.id} className='border-t'>
            <Button
              variant='ghost'
              onClick={() => onOpen(answer)}
              disabled={answer.status !== ATTEMPT_STATUS.DONE}
              className='-mx-2 h-auto min-h-16 w-[calc(100%+1rem)] gap-3 px-2 py-3 text-left text-base font-normal whitespace-normal'
            >
              <span className='text-muted-foreground w-6 shrink-0 tabular-nums'>
                {answer.order + 1}
              </span>
              <span lang='en' className='min-w-0 flex-1'>
                {answer.question.content}
              </span>
              <BandScore value={answer.summary?.overall} />
              <ChevronRight className='text-primary-ink' />
            </Button>
          </li>
        ))}
      </ol>
      {hiddenCount > 0 && (
        <Button
          variant='link'
          size='touch'
          onClick={() => setShowsAll(true)}
          className='px-0'
        >
          Xem {hiddenCount} câu còn lại
        </Button>
      )}
      {note && (
        <Collapsible className='border-t pt-1'>
          <CollapsibleTrigger asChild>
            <Button variant='link' size='touch' className='px-0'>
              <NotebookPen />
              Ghi chú lúc chuẩn bị
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className='bg-muted mb-2 rounded-xl px-4 py-3 leading-7 whitespace-pre-line'>
            {note}
          </CollapsibleContent>
        </Collapsible>
      )}
    </section>
  )
}
