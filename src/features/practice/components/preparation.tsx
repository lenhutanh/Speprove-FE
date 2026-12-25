'use client'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { formatCountdown } from '@/constants'
import { NOTE_MAX_LENGTH } from '@/features/practice/mock-test.constants'
import useCountdown from '@/hooks/use-countdown'
import { cn } from 'cn'
import type { ComponentProps, ReactNode } from 'react'

const PREPARE_SECONDS = 60

interface PreparationTimeProps {
  children: ReactNode
  /** Starts speaking before the minute is over */
  skipLabel: string
  onSkip: () => void
  onOver: () => void
}

/** The minute before a cue card is answered, as in the real test. */
export function PreparationTime({
  children,
  skipLabel,
  onSkip,
  onOver,
}: PreparationTimeProps) {
  const { remaining } = useCountdown(PREPARE_SECONDS, onOver)

  return (
    <div className='flex flex-col items-center gap-3 text-center'>
      <strong role='timer' className='text-4xl tabular-nums sm:text-5xl'>
        {formatCountdown(remaining)}
      </strong>
      <p>{children}</p>
      <Button size='xl' onClick={onSkip}>
        {skipLabel}
      </Button>
    </div>
  )
}

/** A few keywords, written while preparing and only read while speaking. */
export function NoteTextarea({
  className,
  ...props
}: ComponentProps<typeof Textarea>) {
  return (
    <Textarea
      maxLength={NOTE_MAX_LENGTH}
      placeholder='Vài từ khóa là đủ, đừng viết cả câu.'
      className={cn(
        'resize-none rounded-xl p-3.5 text-base leading-7 md:text-base',
        className,
      )}
      {...props}
    />
  )
}
