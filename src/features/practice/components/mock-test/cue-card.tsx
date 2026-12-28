'use client'

import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { NoteTextarea } from '@/features/practice/components/preparation'
import type { CueCardNote } from '@/features/practice/hooks/use-cue-card-note'
import type { CurrentQuestion } from '@/features/practice/mock-test.type'
import { Check } from 'lucide-react'

const PANEL_CLASS =
  'bg-card flex min-w-0 flex-col rounded-xl border px-5 py-5 sm:px-6'

const NOTE_STATUS: Record<CueCardNote['status'], string> = {
  saved: 'Đã lưu',
  saving: 'Đang lưu',
  failed: 'Chưa lưu được',
}

interface CueCardProps {
  question: CurrentQuestion
  note: CueCardNote
  /** While speaking, the note is only for looking at */
  isSpeaking: boolean
}

export function CueCard({ question, note, isSpeaking }: CueCardProps) {
  return (
    <div className='grid gap-4 md:grid-cols-2 md:gap-6'>
      <section lang='en' className={`${PANEL_CLASS} items-start gap-3.5`}>
        <Badge variant='secondary'>Part 2</Badge>
        <h1 className='text-xl font-bold text-pretty sm:text-2xl'>
          {question.content}
        </h1>
        {question.bulletPoints && (
          <>
            <p className='font-semibold'>You should say</p>
            <ul className='list-disc space-y-1 pl-5 text-lg'>
              {question.bulletPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </>
        )}
      </section>
      <section className={`${PANEL_CLASS} gap-3`}>
        <div className='flex items-center justify-between gap-3'>
          <Label htmlFor='cue-card-note' className='text-lg font-bold'>
            Ghi chú của bạn
          </Label>
          {note.text && (
            <span
              role='status'
              className='text-muted-foreground flex items-center gap-1.5 text-sm'
            >
              {note.status === 'saved' && (
                <Check className='text-primary size-4' />
              )}
              {NOTE_STATUS[note.status]}
            </span>
          )}
        </div>
        <NoteTextarea
          id='cue-card-note'
          value={note.text}
          onChange={(event) => note.setText(event.target.value)}
          readOnly={isSpeaking}
          className='min-h-44 flex-1'
        />
        <p className='text-muted-foreground text-sm'>
          Thi xong bạn vẫn xem lại được ghi chú này.
        </p>
      </section>
    </div>
  )
}
