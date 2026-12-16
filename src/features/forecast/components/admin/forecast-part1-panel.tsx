'use client'

import {
  forecastQuestionApiRequest,
  forecastTopicApiRequest,
} from '@/api-requests'
import { EmptyState } from '@/components/shared/empty-state'
import { HasPermission } from '@/components/shared/has-permission'
import { SplitView } from '@/components/shared/split-view'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import {
  CONTENT_STATUS,
  DEFAULT_PAGE_SIZE,
  PART_GROUP,
  PART_KIND,
} from '@/constants'
import { useDebounce, useMobile } from '@/hooks'
import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { FolderOpen, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FORECAST_LIMITS, FORECAST_PERMISSION } from '../../forecast.constants'
import {
  useBankQuestionsQuery,
  useBankTopicsQuery,
  useImportForecastQuestionsMutation,
  useImportForecastTopicsMutation,
} from '../../forecast.queries'
import { QuestionRow } from '../question-row'
import { BankPickerDialog } from './bank-picker-dialog'

interface ForecastPart1PanelProps {
  forecastId: string
}

export function ForecastPart1Panel({ forecastId }: ForecastPart1PanelProps) {
  const isMobile = useMobile()
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [topicFilter, setTopicFilter] = useState('')
  const debouncedTopicFilter = useDebounce(topicFilter)
  const [topicPage, setTopicPage] = useState(1)
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null)
  const [topicPickerOpen, setTopicPickerOpen] = useState(false)
  const [topicSearch, setTopicSearch] = useState('')
  const debouncedTopicSearch = useDebounce(topicSearch)
  const [bankTopicPage, setBankTopicPage] = useState(1)
  const [questionPickerOpen, setQuestionPickerOpen] = useState(false)
  const [questionSearch, setQuestionSearch] = useState('')
  const debouncedQuestionSearch = useDebounce(questionSearch)
  const [bankQuestionPage, setBankQuestionPage] = useState(1)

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

  const allForecastTopicsQuery = useQuery({
    queryKey: [
      'forecast-topic-list',
      { forecastId, limit: FORECAST_LIMITS.TOPICS_MAX, all: true },
    ],
    queryFn: () =>
      forecastTopicApiRequest.getList({
        forecastId,
        page: 1,
        limit: FORECAST_LIMITS.TOPICS_MAX,
        sortOrder: 'asc',
      }),
    enabled: topicPickerOpen,
  })

  const bankTopicsQuery = useBankTopicsQuery(
    {
      search: debouncedTopicSearch || undefined,
      status: CONTENT_STATUS.ACTIVE,
      page: bankTopicPage,
      limit: DEFAULT_PAGE_SIZE,
    },
    topicPickerOpen,
  )

  const bankQuestionsQuery = useBankQuestionsQuery(
    {
      part: PART_KIND.ONE,
      topicId: selectedTopic?.topic.id,
      search: debouncedQuestionSearch || undefined,
      status: CONTENT_STATUS.ACTIVE,
      page: bankQuestionPage,
      limit: DEFAULT_PAGE_SIZE,
    },
    questionPickerOpen && Boolean(selectedTopic?.topic.id),
  )

  const importTopicsMutation = useImportForecastTopicsMutation(forecastId)
  const importQuestionsMutation = useImportForecastQuestionsMutation(forecastId)

  const existingTopicIds = useMemo(
    () =>
      new Set(
        (allForecastTopicsQuery.data?.data ?? topics).map(
          (item) => item.topic.id,
        ),
      ),
    [allForecastTopicsQuery.data?.data, topics],
  )

  const questions = useMemo(
    () => questionsQuery.data?.data ?? [],
    [questionsQuery.data?.data],
  )
  const existingQuestionIds = useMemo(
    () => new Set(questions.map((item) => item.questionId)),
    [questions],
  )

  const handleImportTopics = async (topicIds: string[]) => {
    try {
      await importTopicsMutation.mutateAsync({ topics: topicIds })
      toast.success('Đã thêm chủ đề vào Forecast')
      setTopicPickerOpen(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể thêm chủ đề',
      )
    }
  }

  const handleImportQuestions = async (questionIds: string[]) => {
    if (!selectedTopic) return
    try {
      await importQuestionsMutation.mutateAsync({
        forecastId,
        part: PART_KIND.ONE,
        forecastTopicId: selectedTopic.id,
        questionIds,
      })
      toast.success('Đã thêm câu hỏi Part 1 vào chủ đề')
      setQuestionPickerOpen(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể thêm câu hỏi',
      )
    }
  }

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
          title='Chọn một chủ đề để xem hoặc thêm câu hỏi Part 1.'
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
          />
        ))
      )}
    </div>
  )

  return (
    <>
      <SplitView
        listTitle={`Chủ đề (${topicMeta?.total ?? topics.length})`}
        listAction={
          <HasPermission permission={FORECAST_PERMISSION.UPDATE}>
            <Button
              size='sm'
              variant='outline'
              onClick={() => setTopicPickerOpen(true)}
            >
              <Plus className='size-4' />
              Thêm Topic
            </Button>
          </HasPermission>
        }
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
        detailAction={
          selectedTopic && (
            <HasPermission permission={FORECAST_PERMISSION.UPDATE}>
              <Button size='sm' onClick={() => setQuestionPickerOpen(true)}>
                <Plus className='size-4' />
                Thêm câu hỏi
              </Button>
            </HasPermission>
          )
        }
        detailBody={detailBody}
        mobileDetailOpen={mobileDetailOpen}
        onMobileDetailOpenChange={setMobileDetailOpen}
      />

      <BankPickerDialog
        open={topicPickerOpen}
        onOpenChange={setTopicPickerOpen}
        title='Thêm chủ đề Part 1 từ ngân hàng'
        description='Chọn một hoặc nhiều chủ đề đang hoạt động để gắn vào Forecast.'
        searchPlaceholder='Tìm tên chủ đề...'
        options={(bankTopicsQuery.data?.data ?? []).map((item) => ({
          id: item.id,
          label: item.name,
        }))}
        existingIds={existingTopicIds}
        isLoading={bankTopicsQuery.isLoading}
        isSubmitting={importTopicsMutation.isPending}
        searchValue={topicSearch}
        onSearchChange={(value) => {
          setTopicSearch(value)
          setBankTopicPage(1)
        }}
        meta={bankTopicsQuery.data?.meta}
        onPageChange={setBankTopicPage}
        onConfirm={handleImportTopics}
      />

      <BankPickerDialog
        open={questionPickerOpen}
        onOpenChange={setQuestionPickerOpen}
        title={`Thêm câu hỏi Part 1 (${selectedTopic?.name ?? ''})`}
        description='Chỉ hiển thị các câu hỏi Part 1 thuộc chủ đề này trong ngân hàng.'
        searchPlaceholder='Tìm nội dung câu hỏi...'
        options={(bankQuestionsQuery.data?.data ?? []).map((item) => ({
          id: item.id,
          label: item.content,
        }))}
        existingIds={existingQuestionIds}
        isLoading={bankQuestionsQuery.isLoading}
        isSubmitting={importQuestionsMutation.isPending}
        searchValue={questionSearch}
        onSearchChange={(value) => {
          setQuestionSearch(value)
          setBankQuestionPage(1)
        }}
        meta={bankQuestionsQuery.data?.meta}
        onPageChange={setBankQuestionPage}
        onConfirm={handleImportQuestions}
      />
    </>
  )
}
