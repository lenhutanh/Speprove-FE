'use client'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  PART2_CATEGORY,
  PART2_CATEGORY_OPTIONS,
  PART3_PER_CUE_CARD_MAX,
  PART_GROUP,
} from '@/constants'
import { useForecastQuestionListQuery } from '@/queries'
import { ForecastQuestionType, PinnedQuestion } from '@/types'
import { getOptionLabel } from '@/utils'
import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react'
import React, { useEffect, useMemo, useState } from 'react'
import { QuestionCardItem } from './question-card-item'
import { QuestionDetailView } from './question-detail-view'

interface Part23TabViewProps {
  forecastId: string
  canPin: boolean
  pinnedQuestion: PinnedQuestion | null
  onTogglePin: (qId: string) => void
  isPinPending: boolean
  isUnpinPending: boolean
  targetCueCard?: {
    category?: string
    questionId?: string
    parentContent?: string
  } | null
  onClearTargetCueCard?: () => void
  targetQuestionId?: string | null
  onClearTargetQuestion?: () => void
}

export const Part23TabView: React.FC<Part23TabViewProps> = ({
  forecastId,
  canPin,
  pinnedQuestion,
  onTogglePin,
  isPinPending,
  isUnpinPending,
  targetCueCard,
  onClearTargetCueCard,
  targetQuestionId,
  onClearTargetQuestion,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    PART2_CATEGORY.PERSON,
  )
  const [selectedCueCard, setSelectedCueCard] = useState<Extract<
    ForecastQuestionType,
    { part: 2 }
  > | null>(null)
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    null,
  )
  const [cueCardSearch, setCueCardSearch] = useState('')

  const { data: cueCardsData, isLoading: isCueCardsLoading } =
    useForecastQuestionListQuery({
      enabled: !!forecastId && !selectedCueCard,
      params: {
        forecastId: forecastId || '',
        part: PART_GROUP.PART2,
        category: selectedCategory,
        search: cueCardSearch.trim() || undefined,
        page: 1,
        limit: 100,
        sortOrder: 'asc',
      },
    })

  const cueCards = useMemo(() => {
    const list = (cueCardsData?.data ?? []) as ForecastQuestionType[]
    return list.filter(
      (q): q is Extract<ForecastQuestionType, { part: 2 }> => q.part === 2,
    )
  }, [cueCardsData])

  const filteredCueCards = useMemo(() => {
    return cueCards.filter((c) => c.questionId !== pinnedQuestion?.questionId)
  }, [cueCards, pinnedQuestion?.questionId])

  useEffect(() => {
    if (!targetCueCard) return
    setTimeout(() => {
      if (
        targetCueCard.category &&
        targetCueCard.category !== selectedCategory
      ) {
        setSelectedCategory(targetCueCard.category)
        return
      }
      if (cueCards.length === 0) return
      const found = cueCards.find(
        (c) =>
          c.questionId === targetCueCard.questionId ||
          c.content === targetCueCard.parentContent,
      )
      if (found) {
        setSelectedCueCard(found)
        onClearTargetCueCard?.()
      }
    }, 0)
  }, [targetCueCard, cueCards, selectedCategory, onClearTargetCueCard])

  useEffect(() => {
    if (targetQuestionId && selectedCueCard) {
      setTimeout(() => {
        setSelectedQuestionId(targetQuestionId)
        onClearTargetQuestion?.()
      }, 0)
    }
  }, [targetQuestionId, selectedCueCard, onClearTargetQuestion])

  const { data: part3Data, isLoading: isPart3Loading } =
    useForecastQuestionListQuery({
      enabled: !!forecastId && !!selectedCueCard,
      params: {
        forecastId: forecastId || '',
        part: PART_GROUP.PART3,
        parentId: selectedCueCard?.questionId,
        page: 1,
        limit: PART3_PER_CUE_CARD_MAX,
        sortOrder: 'asc',
      },
    })

  const part3List = useMemo(
    () => (part3Data?.data ?? []) as ForecastQuestionType[],
    [part3Data],
  )

  const filteredPart3 = useMemo(() => {
    return part3List.filter(
      (p3) => p3.questionId !== pinnedQuestion?.questionId,
    )
  }, [part3List, pinnedQuestion?.questionId])

  if (selectedCueCard && selectedQuestionId) {
    const isPart2Detail = selectedQuestionId === selectedCueCard.questionId

    if (isPart2Detail) {
      const isPinned = pinnedQuestion?.questionId === selectedCueCard.questionId
      return (
        <QuestionDetailView
          questionId={selectedCueCard.questionId}
          content={selectedCueCard.content}
          part={2}
          bulletPoints={selectedCueCard.bulletPoints}
          isPinned={isPinned}
          canPin={canPin}
          onTogglePin={() => onTogglePin(selectedCueCard.questionId)}
          isPinPending={isPinPending || isUnpinPending}
          onBack={() => setSelectedQuestionId(null)}
          backLabel='Danh sách câu hỏi'
        />
      )
    }

    const part3Index = part3List.findIndex(
      (p) => p.questionId === selectedQuestionId,
    )
    const currentPart3 = part3List[part3Index]

    if (currentPart3) {
      const isPinned = pinnedQuestion?.questionId === currentPart3.questionId
      const hasPrev = part3Index > 0
      const hasNext = part3Index < part3List.length - 1

      return (
        <QuestionDetailView
          questionId={currentPart3.questionId}
          content={currentPart3.content}
          part={3}
          isPinned={isPinned}
          canPin={canPin}
          onTogglePin={() => onTogglePin(currentPart3.questionId)}
          isPinPending={isPinPending || isUnpinPending}
          onBack={() => setSelectedQuestionId(null)}
          backLabel='Danh sách câu hỏi'
          currentIndex={part3Index}
          totalCount={part3List.length}
          hasPrev={hasPrev}
          hasNext={hasNext}
          onPrev={() => {
            if (hasPrev) {
              setSelectedQuestionId(part3List[part3Index - 1].questionId)
            }
          }}
          onNext={() => {
            if (hasNext) {
              setSelectedQuestionId(part3List[part3Index + 1].questionId)
            }
          }}
        />
      )
    }
  }

  return (
    <div className='space-y-2.5'>
      {!selectedCueCard && (
        <>
          <div className='space-y-1'>
            <label className='text-muted-foreground text-xs font-medium'>
              Danh mục:
            </label>
            <Select
              value={selectedCategory}
              onValueChange={(val) => {
                setSelectedCategory(val)
                setCueCardSearch('')
              }}
            >
              <SelectTrigger className='h-9 w-full text-sm font-medium'>
                <SelectValue placeholder='Chọn danh mục' />
              </SelectTrigger>
              <SelectContent>
                {Object.values(PART2_CATEGORY_OPTIONS).map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className='text-sm'
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Search Cue Cards Input */}
          <div className='relative'>
            <Search className='text-muted-foreground absolute top-2.5 left-2.5 h-3.5 w-3.5' />
            <input
              type='text'
              value={cueCardSearch}
              onChange={(e) => setCueCardSearch(e.target.value)}
              placeholder='Tìm cue card Part 2 & 3...'
              className='border-border/80 bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20 h-9 w-full rounded-lg border pr-8 pl-8 text-sm focus:ring-1 focus:outline-hidden'
            />
            {cueCardSearch && (
              <button
                type='button'
                onClick={() => setCueCardSearch('')}
                className='text-muted-foreground hover:text-foreground absolute top-2 right-2 p-0.5'
              >
                <X className='h-3.5 w-3.5' />
              </button>
            )}
          </div>

          {/* Cue Cards List (Clean, NO [Part 2] badge) */}
          <div className='space-y-1.5 pt-1'>
            {isCueCardsLoading && (
              <div className='space-y-1.5'>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className='h-12 w-full rounded-lg' />
                ))}
              </div>
            )}

            {!isCueCardsLoading && filteredCueCards.length === 0 && (
              <div className='text-muted-foreground py-6 text-center text-xs italic'>
                {cueCards.length > 0
                  ? 'Cue card duy nhất trong danh mục này đang được ghim ở trên.'
                  : 'Không tìm thấy cue card nào trong danh mục này.'}
              </div>
            )}

            {!isCueCardsLoading &&
              filteredCueCards.map((cueCard) => (
                <div
                  key={cueCard.id}
                  onClick={() => {
                    setSelectedCueCard(cueCard)
                    setSelectedQuestionId(null)
                  }}
                  className='group border-border/70 bg-card hover:border-primary/50 hover:bg-accent/40 flex cursor-pointer items-start justify-between rounded-lg border p-2.5 transition-all'
                >
                  <p className='text-foreground group-hover:text-primary text-sm leading-relaxed font-medium'>
                    {cueCard.content}
                  </p>
                  <ChevronRight className='text-muted-foreground group-hover:text-primary mt-0.5 ml-2 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5' />
                </div>
              ))}
          </div>
        </>
      )}

      {selectedCueCard && !selectedQuestionId && (
        <div className='space-y-2.5'>
          <div className='border-border/60 flex items-center gap-2 border-b pb-2'>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => {
                setSelectedCueCard(null)
                setSelectedQuestionId(null)
              }}
              className='text-muted-foreground hover:text-foreground h-7 cursor-pointer gap-1 px-2 text-xs font-medium'
            >
              <ArrowLeft className='h-3.5 w-3.5' />
              <span>Quay lại</span>
            </Button>
            <h3 className='text-foreground truncate text-sm font-semibold'>
              {getOptionLabel(
                PART2_CATEGORY_OPTIONS,
                selectedCueCard.category || selectedCategory,
              )}
            </h3>
          </div>

          {/* Part 2 Cue Card (Compact item, click to view detail & vocab) */}
          {selectedCueCard.questionId !== pinnedQuestion?.questionId && (
            <div className='space-y-1'>
              <QuestionCardItem
                questionId={selectedCueCard.questionId}
                content={selectedCueCard.content}
                part={2}
                bulletPoints={selectedCueCard.bulletPoints}
                isPinned={false}
                canPin={canPin}
                onClick={() =>
                  setSelectedQuestionId(selectedCueCard.questionId)
                }
                showDetailArrow={true}
                onTogglePin={() => onTogglePin(selectedCueCard.questionId)}
                isPinPending={isPinPending || isUnpinPending}
              />
            </div>
          )}

          {/* Part 3 Discussion Questions (Compact list, click to view detail & vocab) */}
          <div className='space-y-2 pt-1.5'>
            <h4 className='text-muted-foreground px-1 text-xs font-semibold tracking-wider uppercase'>
              Câu hỏi thảo luận Part 3
            </h4>

            {isPart3Loading &&
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className='h-12 rounded-lg' />
              ))}

            {!isPart3Loading && filteredPart3.length === 0 && (
              <p className='text-muted-foreground py-3 text-center text-xs italic'>
                {part3List.length > 0
                  ? 'Câu hỏi Part 3 duy nhất đang được ghim ở trên.'
                  : 'Chưa có câu hỏi Part 3 cho đề này.'}
              </p>
            )}

            {filteredPart3.map((p3) => (
              <QuestionCardItem
                key={p3.id}
                questionId={p3.questionId}
                content={p3.content}
                part={3}
                isPinned={false}
                canPin={canPin}
                onClick={() => setSelectedQuestionId(p3.questionId)}
                showDetailArrow={true}
                onTogglePin={() => onTogglePin(p3.questionId)}
                isPinPending={isPinPending || isUnpinPending}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
