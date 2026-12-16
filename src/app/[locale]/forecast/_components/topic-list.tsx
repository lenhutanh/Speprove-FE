'use client'

import {
  forecastQuestionApiRequest,
  forecastTopicApiRequest,
} from '@/api-requests'
import { EmptyState } from '@/components/shared/empty-state'
import { SplitView } from '@/components/shared/split-view'
import { Badge } from '@/components/ui/badge'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import { DEFAULT_PAGE_SIZE, PART_GROUP } from '@/constants'
import { QuestionRow } from '@/features/forecast/components/question-row'
import { useDebounce, useMobile } from '@/hooks'
import route from '@/routes'
import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { FolderOpen, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'

interface TopicListSectionProps {
  forecastId: string
  forecastSlug: string
}

export default function TopicListSection({
  forecastId,
  forecastSlug,
}: TopicListSectionProps) {
  const isMobile = useMobile()
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [topicFilter, setTopicFilter] = useState('')
  const debouncedTopicFilter = useDebounce(topicFilter)
  const [topicPage, setTopicPage] = useState(1)
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null)

  const topicsQuery = useQuery({
    queryKey: [
      'forecast-topic-list',
      {
        forecastId,
        search: debouncedTopicFilter || undefined,
        page: topicPage,
        limit: DEFAULT_PAGE_SIZE,
      },
    ],
    queryFn: () =>
      forecastTopicApiRequest.getList({
        forecastId,
        search: debouncedTopicFilter || undefined,
        page: topicPage,
        limit: DEFAULT_PAGE_SIZE,
        sortOrder: 'asc',
      }),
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

  const questionsQuery = useQuery({
    queryKey: [
      'forecast-question-list',
      {
        forecastId,
        part: PART_GROUP.PART1,
        forecastTopicId: selectedTopic?.id,
        limit: 100,
      },
    ],
    queryFn: () =>
      forecastQuestionApiRequest.getList({
        forecastId,
        part: PART_GROUP.PART1,
        forecastTopicId: selectedTopic?.id,
        page: 1,
        limit: 100,
        sortOrder: 'asc',
      }),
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
          title='Chọn một chủ đề để xem danh sách câu hỏi Part 1.'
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
            href={`${route.forecast}/${forecastSlug}/practice/${question.id}`}
          />
        ))
      )}
    </div>
  )

  return (
    <SplitView
      listTitle={`Chủ đề (${topicMeta?.total ?? topics.length})`}
      listToolbar={
        <InputGroup>
          <InputGroupAddon>
            <Search className='size-4' />
          </InputGroupAddon>
          <InputGroupInput
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value)
              setTopicPage(1)
            }}
            placeholder='Tìm chủ đề...'
          />
          {topicFilter && (
            <InputGroupAddon align='inline-end'>
              <InputGroupButton
                size='icon-xs'
                aria-label='Xoá tìm kiếm'
                onClick={() => {
                  setTopicFilter('')
                  setTopicPage(1)
                }}
              >
                <X className='size-3.5' />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      }
      listBody={listBody}
      listMeta={topicMeta}
      onListPageChange={setTopicPage}
      detailTitle={
        selectedTopic
          ? `${selectedTopic.name} (${questions.length})`
          : 'Câu hỏi'
      }
      detailBody={detailBody}
      mobileDetailOpen={mobileDetailOpen}
      onMobileDetailOpenChange={setMobileDetailOpen}
    />
  )
}
