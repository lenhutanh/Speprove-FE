'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import VocabularyItem from '@/features/vocabulary/components/vocabulary-item'
import { useGetVocabularyQuery } from '@/features/vocabulary/vocabulary.query'
import { getQuestionAudioQueryOptions } from '@/queries'
import { useAppPreference } from '@/store'
import { useQueryClient } from '@tanstack/react-query'
import { cn } from 'cn'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Pin,
  PinOff,
} from 'lucide-react'
import React, { useCallback } from 'react'

export interface QuestionDetailViewProps {
  questionId: string
  content: string
  part?: number
  bulletPoints?: string[]
  badgeLabel?: string
  isPinned?: boolean
  canPin?: boolean
  onTogglePin?: () => void
  isPinPending?: boolean
  onBack: () => void
  backLabel?: string
  onNext?: () => void
  onPrev?: () => void
  hasNext?: boolean
  hasPrev?: boolean
  currentIndex?: number
  totalCount?: number
}

export const QuestionDetailView: React.FC<QuestionDetailViewProps> = ({
  questionId,
  content,
  part,
  bulletPoints = [],
  badgeLabel,
  isPinned = false,
  canPin = false,
  onTogglePin,
  isPinPending = false,
  onBack,
  backLabel = 'Quay lại',
  onNext,
  onPrev,
  hasNext = false,
  hasPrev = false,
  currentIndex,
  totalCount,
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

  const { data: vocabData, isLoading: isVocabLoading } = useGetVocabularyQuery(
    questionId,
    undefined,
  )
  const vocabularies = vocabData?.data ?? []

  const displayBadge = badgeLabel ?? (part ? `Part ${part}` : undefined)

  return (
    <div className='space-y-3'>
      <div className='border-border/60 flex items-center justify-between border-b pb-2'>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          onClick={onBack}
          className='text-muted-foreground hover:text-foreground h-7 cursor-pointer gap-1 px-2 text-xs font-medium'
        >
          <ArrowLeft className='h-3.5 w-3.5' />
          <span className='max-w-35 truncate'>{backLabel}</span>
        </Button>

        {totalCount !== undefined && totalCount > 1 && (
          <div className='text-muted-foreground flex items-center gap-1 text-xs'>
            <span>
              {currentIndex !== undefined ? currentIndex + 1 : 1}/{totalCount}
            </span>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              onClick={onPrev}
              disabled={!hasPrev}
              className='text-muted-foreground h-6 w-6 cursor-pointer disabled:opacity-30'
              title='Câu trước'
            >
              <ChevronLeft className='h-3.5 w-3.5' />
            </Button>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              onClick={onNext}
              disabled={!hasNext}
              className='text-muted-foreground h-6 w-6 cursor-pointer disabled:opacity-30'
              title='Câu tiếp theo'
            >
              <ChevronRight className='h-3.5 w-3.5' />
            </Button>
          </div>
        )}
      </div>

      <div
        className={cn(
          'bg-card relative space-y-2 rounded-xl border p-3 transition-all duration-200',
          isPinned
            ? 'border-primary/50 bg-primary/5 shadow-xs'
            : 'border-border/70',
        )}
      >
        <div className='flex items-center justify-between gap-2'>
          <div className='flex items-center gap-2'>
            <div className='shrink-0'>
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

          {canPin && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  onClick={onTogglePin}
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
        </div>

        <p className='text-foreground text-sm leading-relaxed font-medium'>
          {content}
        </p>

        {bulletPoints && bulletPoints.length > 0 && (
          <div className='text-muted-foreground space-y-1 pt-1 text-xs'>
            <p className='text-foreground text-xs font-medium'>
              You should say:
            </p>
            <ul className='list-inside list-disc space-y-0.5 pl-1 text-xs leading-relaxed'>
              {bulletPoints.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className='space-y-2 pt-1'>
        <div className='text-foreground flex items-center gap-1.5 px-0.5 text-xs font-semibold'>
          <Lightbulb className='h-3.5 w-3.5 text-amber-500' />
          <span>Gợi ý từ vựng</span>
        </div>

        {isVocabLoading && (
          <div className='space-y-2'>
            <Skeleton className='h-16 w-full rounded-lg' />
            <Skeleton className='h-16 w-full rounded-lg' />
          </div>
        )}

        {!isVocabLoading && vocabularies.length === 0 && (
          <div className='text-muted-foreground border-border/70 rounded-lg border border-dashed p-4 text-center text-xs italic'>
            Chưa có từ vựng gợi ý cho câu hỏi này.
          </div>
        )}

        {!isVocabLoading && vocabularies.length > 0 && (
          <div className='space-y-2'>
            {vocabularies.map((vocab) => (
              <VocabularyItem
                key={vocab.id}
                vocabulary={vocab}
                variant='compact'
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
