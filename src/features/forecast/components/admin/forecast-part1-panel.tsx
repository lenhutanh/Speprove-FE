'use client'

import { BankPickerDialog } from '@/components/shared/bank-picker-dialog'
import { HasPermission } from '@/components/shared/has-permission'
import { Button } from '@/components/ui/button'
import { CONTENT_STATUS, DEFAULT_PAGE_SIZE, PART_KIND } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import {
  useQuestionListQuery,
  useTopicListQuery,
} from '@/features/question-bank/question-bank.query'
import { useDebounce } from '@/hooks'
import { useForecastTopicListQuery } from '@/queries'
import type { ForecastQuestionType, ForecastTopicType } from '@/types'
import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FORECAST_LIMITS } from '../../forecast.constants'
import {
  useImportForecastQuestionsMutation,
  useImportForecastTopicsMutation,
} from '../../forecast.queries'
import { ForecastPart1View } from '../forecast-part1-view'

interface ForecastPart1PanelProps {
  forecastId: string
}

interface Part1PickersProps {
  forecastId: string
  selectedTopic: ForecastTopicType | null
  topics: ForecastTopicType[]
  questions: ForecastQuestionType[]
  topicPickerOpen: boolean
  setTopicPickerOpen: (open: boolean) => void
  questionPickerOpen: boolean
  setQuestionPickerOpen: (open: boolean) => void
}

function Part1Pickers({
  forecastId,
  selectedTopic,
  topics,
  questions,
  topicPickerOpen,
  setTopicPickerOpen,
  questionPickerOpen,
  setQuestionPickerOpen,
}: Part1PickersProps) {
  const [topicSearch, setTopicSearch] = useState('')
  const debouncedTopicSearch = useDebounce(topicSearch)
  const [bankTopicPage, setBankTopicPage] = useState(1)
  const [questionSearch, setQuestionSearch] = useState('')
  const debouncedQuestionSearch = useDebounce(questionSearch)
  const [bankQuestionPage, setBankQuestionPage] = useState(1)

  const allForecastTopicsQuery = useForecastTopicListQuery({
    params: {
      forecastId,
      page: 1,
      limit: FORECAST_LIMITS.TOPICS_MAX,
      sortOrder: 'asc',
    },
    enabled: topicPickerOpen,
  })

  const bankTopicsQuery = useTopicListQuery(
    {
      search: debouncedTopicSearch || undefined,
      status: CONTENT_STATUS.ACTIVE,
      page: bankTopicPage,
      limit: DEFAULT_PAGE_SIZE,
    },
    topicPickerOpen,
  )

  const bankQuestionsQuery = useQuestionListQuery(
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

  return (
    <>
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

export function ForecastPart1Panel({ forecastId }: ForecastPart1PanelProps) {
  const [topicPickerOpen, setTopicPickerOpen] = useState(false)
  const [questionPickerOpen, setQuestionPickerOpen] = useState(false)

  return (
    <ForecastPart1View
      forecastId={forecastId}
      emptySelectionTitle='Chọn một chủ đề để xem hoặc thêm câu hỏi Part 1.'
      listAction={
        <HasPermission permission={PERMISSION.FORECAST.UPDATE}>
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
      renderDetailAction={() => (
        <HasPermission permission={PERMISSION.FORECAST.UPDATE}>
          <Button size='sm' onClick={() => setQuestionPickerOpen(true)}>
            <Plus className='size-4' />
            Thêm câu hỏi
          </Button>
        </HasPermission>
      )}
      renderOverlays={({ selectedTopic, topics, questions }) => (
        <Part1Pickers
          forecastId={forecastId}
          selectedTopic={selectedTopic}
          topics={topics}
          questions={questions}
          topicPickerOpen={topicPickerOpen}
          setTopicPickerOpen={setTopicPickerOpen}
          questionPickerOpen={questionPickerOpen}
          setQuestionPickerOpen={setQuestionPickerOpen}
        />
      )}
    />
  )
}
