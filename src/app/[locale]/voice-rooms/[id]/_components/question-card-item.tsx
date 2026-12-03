'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { getQuestionAudioQueryOptions } from '@/queries'
import { useAppPreference } from '@/store'
import { useQueryClient } from '@tanstack/react-query'
import { ChevronRight, Pin, PinOff } from 'lucide-react'
import React, { useCallback } from 'react'

export interface QuestionCardItemProps {
  questionId: string
  content: string
  part?: number
  bulletPoints?: string[]
  badgeLabel?: string
  isPinned?: boolean
  canPin?: boolean
  onTogglePin?: () => void
  isPinPending?: boolean
  className?: string
  onClick?: () => void
  showDetailArrow?: boolean
}

export const QuestionCardItem: React.FC<QuestionCardItemProps> = ({
  questionId,
  content,
  part,
  bulletPoints = [],
  badgeLabel,
  isPinned = false,
  canPin = false,
  onTogglePin,
  isPinPending = false,
  className,
  onClick,
  showDetailArrow = false,
}) => {
  const queryClient = useQueryClient()
  const { voiceId } = useAppPreference()

  const resolveAudioUrl = useCallback(async () => {
    if (!voiceId || !questionId) return undefined

    const res = await queryClient.fetchQuery(
      getQuestionAudioQueryOptions(questionId, voiceId),
    )

    return res?.data?.audioUrl
  }, [queryClient, questionId, voiceId])

  const displayBadge = badgeLabel ?? (part ? `Part ${part}` : undefined)

  return (
    <div
      onClick={onClick}
      className={cn(
        'group bg-card relative space-y-1.5 rounded-xl border p-2.5 transition-all duration-200',
        isPinned
          ? 'border-primary/50 bg-primary/5 shadow-xs'
          : 'border-border/70 hover:border-border',
        onClick && 'hover:border-primary/50 hover:bg-accent/30 cursor-pointer',
        className,
      )}
    >
      <div className='flex items-center justify-between gap-2'>
        <div className='flex items-center gap-2'>
          <div className='shrink-0' onClick={(e) => e.stopPropagation()}>
            <AudioPlayer
              variant='minimal'
              iconVariant='volume'
              resolveUrl={resolveAudioUrl}
            />
          </div>

          {displayBadge && (
            <Badge
              variant='outline'
              className='text-muted-foreground h-5 px-1.5 text-xs font-normal'
            >
              {displayBadge}
            </Badge>
          )}
        </div>

        <div className='flex shrink-0 items-center gap-1.5'>
          {canPin && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  onClick={(e) => {
                    e.stopPropagation()
                    onTogglePin?.()
                  }}
                  disabled={isPinPending}
                  className={cn(
                    'shrink-0 cursor-pointer border-none bg-transparent p-1 transition-colors outline-none disabled:opacity-40',
                    isPinned
                      ? 'text-primary hover:text-destructive'
                      : 'text-muted-foreground/60 hover:text-foreground',
                  )}
                >
                  {isPinned ? (
                    <PinOff className='h-3.5 w-3.5' />
                  ) : (
                    <Pin className='h-3.5 w-3.5' />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side='left' className='text-xs'>
                {isPinned ? 'Bỏ ghim câu hỏi' : 'Ghim câu hỏi'}
              </TooltipContent>
            </Tooltip>
          )}

          {showDetailArrow && (
            <ChevronRight className='text-muted-foreground group-hover:text-primary h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5' />
          )}
        </div>
      </div>

      <p className='text-foreground group-hover:text-primary text-sm leading-relaxed font-medium transition-colors'>
        {content}
      </p>

      {bulletPoints && bulletPoints.length > 0 && (
        <div className='text-muted-foreground space-y-1 pt-1 text-xs'>
          <p className='text-foreground text-xs font-medium'>You should say:</p>
          <ul className='list-inside list-disc space-y-0.5 pl-1 text-xs leading-relaxed'>
            {bulletPoints.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
