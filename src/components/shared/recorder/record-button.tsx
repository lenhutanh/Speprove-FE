'use client'

import { Button } from '@/components/ui/button'
import { formatCountdown } from '@/constants'
import { cn } from 'cn'
import { Mic, Square } from 'lucide-react'
import { VoiceBars } from './voice-bars'

interface RecordButtonProps {
  isRecording: boolean
  analyser: AnalyserNode | null
  /** Shown beside the button while recording */
  secondsLeft?: number
  onStart: () => void
  onStop: () => void
  disabled?: boolean
  /** One line under the button: what to do now */
  hint?: string
}

export function RecordButton({
  isRecording,
  analyser,
  secondsLeft,
  onStart,
  onStop,
  disabled = false,
  hint,
}: RecordButtonProps) {
  return (
    <div className='flex w-full flex-col items-center gap-3.5'>
      <div className='grid w-full max-w-105 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6'>
        <span>
          {isRecording && secondsLeft !== undefined && (
            <span role='timer' className='flex flex-col items-end'>
              <strong className='text-2xl tabular-nums'>
                {formatCountdown(secondsLeft)}
              </strong>
              <span className='text-muted-foreground text-sm'>còn lại</span>
            </span>
          )}
        </span>
        <Button
          type='button'
          onClick={isRecording ? onStop : onStart}
          disabled={disabled}
          aria-label={isRecording ? 'Dừng ghi âm' : 'Bắt đầu ghi âm'}
          className={cn(
            'size-21 rounded-full transition-transform active:scale-95',
            isRecording && 'bg-red-700 hover:bg-red-700/90',
          )}
        >
          {isRecording ? (
            <Square className='size-7 fill-current' />
          ) : (
            <Mic className='size-9' />
          )}
        </Button>
        <span>{isRecording && <VoiceBars analyser={analyser} />}</span>
      </div>
      {hint && <p className='text-center text-pretty'>{hint}</p>}
    </div>
  )
}
