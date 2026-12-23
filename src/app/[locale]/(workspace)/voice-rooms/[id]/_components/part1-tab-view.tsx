'use client'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PART_GROUP } from '@/constants'
import {
  useForecastQuestionListQuery,
  useForecastTopicListQuery,
} from '@/queries'
import { ForecastQuestionType, PinnedQuestion } from '@/types'
import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react'
import React, { useEffect, useMemo, useState } from 'react'
import { QuestionCardItem } from './question-card-item'
import { QuestionDetailView } from './question-detail-view'

interface Part1TabViewProps {
  forecastId: string
  canPin: boolean
  pinnedQuestion: PinnedQuestion | null
  onTogglePin: (qId: string) => void
  isPinPending: boolean
  isUnpinPending: boolean
  targetTopicName?: string | null
  onClearTargetTopic?: () => void
  targetQuestionId?: string | null
  onClearTargetQuestion?: () => void
}

export const Part1TabView: React.FC<Part1TabViewProps> = ({
  forecastId,
  canPin,
  pinnedQuestion,
  onTogglePin,
  isPinPending,
  isUnpinPending,
  targetTopicName,
  onClearTargetTopic,
  targetQuestionId,
  onClearTargetQuestion,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<{
    id: string
    name: string
  } | null>(null)
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    null,
  )
  const [topicSearch, setTopicSearch] = useState('')

  const { data: topicsData, isLoading: isTopicsLoading } =
    useForecastTopicListQuery({
      enabled: !!forecastId && !selectedTopic,
      params: {
        forecastId: forecastId || '',
        search: topicSearch.trim() || undefined,
        page: 1,
        limit: 100,
        sortOrder: 'asc',
      },
    })
  const topics = useMemo(() => topicsData?.data ?? [], [topicsData?.data])

  useEffect(() => {
    if (targetTopicName && topics.length > 0) {
      const found = topics.find((t) => t.topic.name === targetTopicName)
      if (found) {
        setTimeout(() => {
          setSelectedTopic({ id: found.id, name: found.topic.name })
          onClearTargetTopic?.()
        }, 0)
      }
    }
  }, [targetTopicName, topics, onClearTargetTopic])

  const { data: part1QuestionsData, isLoading: isPart1QuestionsLoading } =
    useForecastQuestionListQuery({
      enabled: !!forecastId && !!selectedTopic?.id,
      params: {
        forecastId: forecastId || '',
        forecastTopicId: selectedTopic?.id,
        part: PART_GROUP.PART1,
        page: 1,
        limit: 100,
        sortOrder: 'asc',
      },
    })
  const part1Questions = useMemo(
    () => (part1QuestionsData?.data ?? []) as ForecastQuestionType[],
    [part1QuestionsData?.data],
  )

  useEffect(() => {
    if (targetQuestionId && part1Questions.length > 0) {
      setTimeout(() => {
        setSelectedQuestionId(targetQuestionId)
        onClearTargetQuestion?.()
      }, 0)
    }
  }, [targetQuestionId, part1Questions, onClearTargetQuestion])

  const filteredPart1Questions = useMemo(() => {
    return part1Questions.filter(
      (q) => q.questionId !== pinnedQuestion?.questionId,
    )
  }, [part1Questions, pinnedQuestion?.questionId])

  const currentActiveQuestionIndex = useMemo(() => {
    if (!selectedQuestionId) return -1
    return part1Questions.findIndex((q) => q.questionId === selectedQuestionId)
  }, [selectedQuestionId, part1Questions])

  const currentActiveQuestion = useMemo(() => {
    if (currentActiveQuestionIndex === -1) return null
    return part1Questions[currentActiveQuestionIndex]
  }, [currentActiveQuestionIndex, part1Questions])

  if (selectedTopic && currentActiveQuestion) {
    const isPinned =
      pinnedQuestion?.questionId === currentActiveQuestion.questionId
    const hasPrev = currentActiveQuestionIndex > 0
    const hasNext = currentActiveQuestionIndex < part1Questions.length - 1

    return (
      <QuestionDetailView
        questionId={currentActiveQuestion.questionId}
        content={currentActiveQuestion.content}
        part={1}
        badgeLabel='Part 1'
        isPinned={isPinned}
        canPin={canPin}
        onTogglePin={() => onTogglePin(currentActiveQuestion.questionId)}
        isPinPending={isPinPending || isUnpinPending}
        onBack={() => setSelectedQuestionId(null)}
        backLabel={selectedTopic.name}
        currentIndex={currentActiveQuestionIndex}
        totalCount={part1Questions.length}
        hasPrev={hasPrev}
        hasNext={hasNext}
        onPrev={() => {
          if (hasPrev) {
            setSelectedQuestionId(
              part1Questions[currentActiveQuestionIndex - 1].questionId,
            )
          }
        }}
        onNext={() => {
          if (hasNext) {
            setSelectedQuestionId(
              part1Questions[currentActiveQuestionIndex + 1].questionId,
            )
          }
        }}
      />
    )
  }

  return (
    <div className='space-y-2.5'>
      {!selectedTopic && (
        <>
          <div className='relative'>
            <Search className='text-muted-foreground absolute top-2.5 left-2.5 h-3.5 w-3.5' />
            <input
              type='text'
              value={topicSearch}
              onChange={(e) => setTopicSearch(e.target.value)}
              placeholder='Tìm chủ đề Part 1...'
              className='border-border/80 bg-background text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20 h-9 w-full rounded-lg border pr-8 pl-8 text-sm focus:ring-1 focus:outline-hidden'
            />
            {topicSearch && (
              <button
                type='button'
                onClick={() => setTopicSearch('')}
                className='text-muted-foreground hover:text-foreground absolute top-2 right-2 p-0.5'
              >
                <X className='h-3.5 w-3.5' />
              </button>
            )}
          </div>

          {/* Topics List */}
          <div className='space-y-1.5 pt-1'>
            {isTopicsLoading && (
              <div className='space-y-1.5'>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className='h-10 w-full rounded-lg' />
                ))}
              </div>
            )}

            {!isTopicsLoading && topics.length === 0 && (
              <div className='text-muted-foreground py-6 text-center text-xs'>
                Không tìm thấy chủ đề nào phù hợp.
              </div>
            )}

            {!isTopicsLoading &&
              topics.map((t) => (
                <div
                  key={t.id}
                  onClick={() => {
                    setSelectedTopic({
                      id: t.id,
                      name: t.topic.name,
                    })
                    setSelectedQuestionId(null)
                  }}
                  className='group border-border/70 bg-card hover:border-primary/50 hover:bg-accent/40 flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-all'
                >
                  <span className='text-foreground group-hover:text-primary truncate text-sm font-medium'>
                    {t.topic.name}
                  </span>
                  <ChevronRight className='text-muted-foreground group-hover:text-primary h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5' />
                </div>
              ))}
          </div>
        </>
      )}

      {selectedTopic && !selectedQuestionId && (
        <div className='space-y-2.5'>
          <div className='border-border/60 flex items-center gap-2 border-b pb-2'>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => {
                setSelectedTopic(null)
                setSelectedQuestionId(null)
              }}
              className='text-muted-foreground hover:text-foreground h-7 cursor-pointer gap-1 px-2 text-xs font-medium'
            >
              <ArrowLeft className='h-3.5 w-3.5' />
              <span>Quay lại</span>
            </Button>
            <h3 className='text-foreground truncate text-sm font-semibold'>
              {selectedTopic.name}
            </h3>
          </div>

          {/* Questions List (Compact, no vocab) */}
          {isPart1QuestionsLoading && (
            <div className='space-y-2'>
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className='h-14 w-full rounded-xl' />
              ))}
            </div>
          )}

          {!isPart1QuestionsLoading && filteredPart1Questions.length === 0 && (
            <div className='text-muted-foreground py-6 text-center text-xs italic'>
              {part1Questions.length > 0
                ? 'Câu hỏi duy nhất trong chủ đề này đang được ghim ở trên.'
                : 'Không có câu hỏi nào trong chủ đề này.'}
            </div>
          )}

          {!isPart1QuestionsLoading &&
            filteredPart1Questions.map((q) => (
              <QuestionCardItem
                key={q.id}
                questionId={q.questionId}
                content={q.content}
                part={1}
                isPinned={false}
                canPin={canPin}
                onClick={() => setSelectedQuestionId(q.questionId)}
                showDetailArrow={true}
                onTogglePin={() => onTogglePin(q.questionId)}
                isPinPending={isPinPending || isUnpinPending}
              />
            ))}
        </div>
      )}
    </div>
  )
}
