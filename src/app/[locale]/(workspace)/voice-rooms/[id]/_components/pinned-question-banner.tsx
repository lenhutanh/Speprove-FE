'use client'

import { Button } from '@/components/ui/button'
import { PART2_CATEGORY_OPTIONS } from '@/constants'
import { PinnedQuestion } from '@/types'
import { getOptionLabel } from '@/utils'
import { ArrowRight } from 'lucide-react'
import React from 'react'
import { QuestionCardItem } from './question-card-item'

export interface PinnedQuestionBannerProps {
  pinnedQuestion: PinnedQuestion
  canPin: boolean
  onUnpin: () => void
  isUnpinPending?: boolean
  onNavigateToDetail?: () => void
  contextLabel?: string
}

export const PinnedQuestionBanner: React.FC<PinnedQuestionBannerProps> = ({
  pinnedQuestion,
  canPin,
  onUnpin,
  isUnpinPending = false,
  onNavigateToDetail,
  contextLabel,
}) => {
  return (
    <div className='border-primary/40 bg-primary/5 relative mb-2.5 space-y-2 rounded-xl border p-2.5 shadow-xs'>
      <QuestionCardItem
        questionId={pinnedQuestion.questionId}
        content={pinnedQuestion.content}
        part={pinnedQuestion.part}
        bulletPoints={pinnedQuestion.bulletPoints}
        isPinned={true}
        canPin={canPin}
        onTogglePin={onUnpin}
        isPinPending={isUnpinPending}
        className='border-0 bg-transparent p-0 shadow-none'
      />

      {(contextLabel || onNavigateToDetail) && (
        <div className='border-border/40 flex items-center justify-between border-t pt-1.5 text-xs'>
          <span className='text-muted-foreground truncate text-xs'>
            {contextLabel ||
              pinnedQuestion.topicName ||
              pinnedQuestion.parentContent ||
              getOptionLabel(PART2_CATEGORY_OPTIONS, pinnedQuestion.category)}
          </span>

          {onNavigateToDetail && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={onNavigateToDetail}
              className='text-primary hover:bg-primary/10 hover:text-primary h-6 cursor-pointer gap-1 px-1.5 text-xs font-medium'
            >
              <span>Chi tiết</span>
              <ArrowRight className='h-3 w-3' />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
