'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { SplitView } from '@/components/shared/split-view'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { DEFAULT_PAGE_SIZE, PART_GROUP } from '@/constants'
import { useDebounce, useMobile } from '@/hooks'
import {
  useForecastQuestionListQuery,
  useForecastTopicListQuery,
} from '@/queries'
import route from '@/routes'
import type { ForecastQuestionType, ForecastTopicType } from '@/types'
import { cn } from 'cn'
import { FolderOpen } from 'lucide-react'
import { type ReactNode, useMemo, useState } from 'react'
import { ForecastSearchInput } from './forecast-search-input'
import { QuestionRow } from './question-row'

export interface ForecastPart1OverlayContext {
  selectedTopic: ForecastTopicType | null
  topics: ForecastTopicType[]
  questions: ForecastQuestionType[]
}

interface ForecastPart1ViewProps {
  forecastId: string
  forecastSlug?: string
  emptySelectionTitle?: string
  listAction?: ReactNode
  renderDetailAction?: (selectedTopic: ForecastTopicType) => ReactNode
  renderOverlays?: (ctx: ForecastPart1OverlayContext) => ReactNode
}

export function ForecastPart1View({
  forecastId,
  forecastSlug,
  emptySelectionTitle = 'Chọn một chủ đề để xem danh sách câu hỏi Part 1.',
  listAction,
  renderDetailAction,
  renderOverlays,
}: ForecastPart1ViewProps) {
  const isMobile = useMobile()
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [topicFilter, setTopicFilter] = useState('')
  const debouncedTopicFilter = useDebounce(topicFilter)
  const [topicPage, setTopicPage] = useState(1)
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null)

  const topicsQuery = useForecastTopicListQuery({
    params: {
      forecastId,
      search: debouncedTopicFilter || undefined,
      page: topicPage,
      limit: DEFAULT_PAGE_SIZE,
      sortOrder: 'asc',
    },
    enabled: Boolean(forecastId),
  })

  const topics = useMemo(
    () => topicsQuery.data?.data ?? [],
    [topicsQuery.data?.data],
  )
  const topicMeta = topicsQuery.data?.meta

  const selectedTopic = useMemo(
    () =>
      topics.find((topic) => topic.id === selectedTopicId) ?? topics[0] ?? null,
    [topics, selectedTopicId],
  )

  const questionsQuery = useForecastQuestionListQuery({
    params: {
      forecastId,
      part: PART_GROUP.PART1,
      forecastTopicId: selectedTopic?.id,
      page: 1,
      limit: 100,
      sortOrder: 'asc',
    },
    enabled: Boolean(selectedTopic?.id),
  })

  const questions = useMemo(
    () => questionsQuery.data?.data ?? [],
    [questionsQuery.data?.data],
  )

  const listBody = topicsQuery.isLoading ? (
    <div className='space-y-1.5'>
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className='h-10 w-full' />
      ))}
    </div>
  ) : topics.length === 0 ? (
    <EmptyState
      size='sm'
      icon={<FolderOpen />}
      title={
        topicFilter
          ? 'Không tìm thấy chủ đề phù hợp.'
          : 'Chưa có chủ đề Part 1 nào.'
      }
    />
  ) : (
    <div className='space-y-1.5'>
      {topics.map((topic) => (
        <button
          key={topic.id}
          type='button'
          onClick={() => {
            setSelectedTopicId(topic.id)
            if (isMobile) setMobileDetailOpen(true)
          }}
          className={cn(
            'flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left text-sm transition-colors',
            selectedTopic?.id === topic.id
              ? 'border-primary bg-primary/5 text-foreground font-medium'
              : 'border-border hover:bg-muted/50',
          )}
        >
          <Badge variant='outline' className='shrink-0'>
            {topic.order}
          </Badge>
          <span className='min-w-0 flex-1 truncate'>{topic.name}</span>
        </button>
      ))}
    </div>
  )

  const detailBody = (
    <div className='space-y-2'>
      {!selectedTopic ? (
        <EmptyState
          size='sm'
          icon={<FolderOpen />}
          title={emptySelectionTitle}
        />
      ) : questionsQuery.isLoading ? (
        Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className='h-12 w-full' />
        ))
      ) : questions.length === 0 ? (
        <EmptyState
          size='sm'
          icon={<FolderOpen />}
          title='Chủ đề này chưa có câu hỏi Part 1 nào.'
        />
      ) : (
        questions.map((question, idx) => (
          <QuestionRow
            key={question.id}
            index={idx + 1}
            content={question.content}
            href={
              forecastSlug
                ? `${route.forecast}/${forecastSlug}/practice/${question.id}`
                : undefined
            }
          />
        ))
      )}
    </div>
  )

  return (
    <>
      <SplitView
        listTitle={`Chủ đề (${topicMeta?.total ?? topics.length})`}
        listAction={listAction}
        listToolbar={
          <ForecastSearchInput
            value={topicFilter}
            onChange={(value) => {
              setTopicFilter(value)
              setTopicPage(1)
            }}
            placeholder='Tìm chủ đề...'
          />
        }
        listBody={listBody}
        listMeta={topicMeta}
        onListPageChange={setTopicPage}
        detailTitle={
          selectedTopic
            ? `${selectedTopic.name} (${questions.length})`
            : 'Câu hỏi'
        }
        detailAction={
          selectedTopic ? renderDetailAction?.(selectedTopic) : undefined
        }
        detailBody={detailBody}
        mobileDetailOpen={mobileDetailOpen}
        onMobileDetailOpenChange={setMobileDetailOpen}
      />
      {renderOverlays?.({ selectedTopic, topics, questions })}
    </>
  )
}
