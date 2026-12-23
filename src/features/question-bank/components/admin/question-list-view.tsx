'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { SearchSelect } from '@/components/shared/search-select'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  CONTENT_STATUS,
  PART2_CATEGORY_OPTIONS,
  PART_KIND,
  type PartKind,
} from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useVocabularyCountsQuery } from '@/features/vocabulary/vocabulary.query'
import { useDebounce, usePermission } from '@/hooks'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { CheckCheck, Plus } from 'lucide-react'
import { useState } from 'react'
import { useQuestionFilters } from '../../hooks/use-question-filters'
import {
  BANK_PICKER_LIMIT,
  CONTENT_STATUS_LABEL,
} from '../../question-bank.constants'
import {
  useActivateDraftsMutation,
  useDeleteQuestionMutation,
  useQuestionListQuery,
  useSetQuestionStatusMutation,
  useTopicListQuery,
} from '../../question-bank.query'
import type { QuestionScope, QuestionType } from '../../question-bank.type'
import { ALL_FILTER, NEXT_STATUS } from '../../question-bank.util'
import { DifficultyFilter } from './difficulty-filter'
import { getQuestionColumns } from './question-columns'
import { QuestionFormDialog } from './question-form-dialog'

const PART_TABS = [
  { value: String(PART_KIND.ONE), label: 'Part 1' },
  { value: String(PART_KIND.TWO), label: 'Part 2' },
  { value: String(PART_KIND.THREE), label: 'Part 3' },
] as const

interface QuestionListViewProps {
  scope?: QuestionScope
  parentLabel?: string
  addDisabledReason?: string
}

export function QuestionListView({
  scope,
  parentLabel,
  addDisabledReason,
}: QuestionListViewProps) {
  const router = useRouter()
  const { can } = usePermission()
  const filters = useQuestionFilters(scope)
  const { query } = filters
  const { data, isLoading, isError, refetch } = useQuestionListQuery(query)
  const statusMutation = useSetQuestionStatusMutation()
  const deleteMutation = useDeleteQuestionMutation()
  const activateMutation = useActivateDraftsMutation()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<QuestionType | null>(null)
  const [topicSearch, setTopicSearch] = useState('')
  const debouncedTopicSearch = useDebounce(topicSearch, 500)

  const showTopicFilter =
    !scope && query.part === PART_KIND.ONE && can(PERMISSION.TOPIC.LIST)
  const topicsQuery = useTopicListQuery(
    { search: debouncedTopicSearch || undefined, limit: BANK_PICKER_LIMIT },
    showTopicFilter,
  )

  const { request, confirmProps } = useConfirmAction<QuestionType>({
    describe: (question) =>
      question.status === CONTENT_STATUS.ACTIVE
        ? {
            title: 'Tạm dừng câu hỏi',
            description:
              'Học viên sẽ không luyện được câu hỏi này và nó không còn xuất hiện trong bài thi thử.',
            confirmLabel: 'Tạm dừng',
            failure: 'Không thể tạm dừng câu hỏi',
            variant: 'destructive',
          }
        : {
            title: 'Kích hoạt câu hỏi',
            description:
              question.status === CONTENT_STATUS.DRAFT
                ? 'Câu hỏi sẽ được kích hoạt và có thể dùng cho học viên và forecast.'
                : 'Câu hỏi sẽ hiển thị lại cho học viên.',
            confirmLabel: 'Kích hoạt',
            failure: 'Không thể kích hoạt câu hỏi',
          },
    run: (question) =>
      statusMutation.mutateAsync({
        id: question.id,
        body: { status: NEXT_STATUS[question.status] },
      }),
  })

  const { request: requestDelete, confirmProps: deleteProps } =
    useConfirmAction<QuestionType>({
      describe: () => ({
        title: 'Xóa bản nháp câu hỏi',
        description: 'Câu hỏi sẽ bị xóa vĩnh viễn và không thể khôi phục.',
        confirmLabel: 'Xóa',
        failure: 'Không thể xóa câu hỏi',
        variant: 'destructive',
      }),
      run: (question) => deleteMutation.mutateAsync(question.id),
    })

  const { request: requestActivateAll, confirmProps: activateAllProps } =
    useConfirmAction<QuestionScope>({
      describe: () => ({
        title: 'Kích hoạt tất cả bản nháp',
        description: `Mọi câu hỏi đang là bản nháp của "${parentLabel ?? 'mục này'}" sẽ được kích hoạt. Câu đang tạm dừng giữ nguyên.`,
        confirmLabel: 'Kích hoạt tất cả',
        failure: 'Không thể kích hoạt các bản nháp',
      }),
      run: async (target) => {
        const res = await activateMutation.mutateAsync(
          target.part === PART_KIND.ONE
            ? { part: target.part, topicId: target.topicId }
            : { part: target.part, parentId: target.parentId },
        )
        return { message: `Đã kích hoạt ${res.data.activated} câu hỏi` }
      },
    })

  const questions = data?.data ?? []
  const firstIndex = ((data?.meta?.page ?? 1) - 1) * (data?.meta?.limit ?? 0)
  const firstRow = questions[0]
  const canSeeVocabulary = can(PERMISSION.VOCABULARY.LIST)
  const countsQuery = useVocabularyCountsQuery(
    questions.map((question) => question.id),
    canSeeVocabulary,
  )
  const columns = getQuestionColumns(
    filters.part,
    firstIndex,
    {
      onEdit: (item) => {
        setEditing(item)
        setFormOpen(true)
      },
      onToggleStatus: request,
      onDelete: requestDelete,
      onViewPart3: (item) => router.push(`${route.adminQuestions}/${item.id}`),
      onViewVocabulary: (item) =>
        router.push(`${route.adminQuestions}/${item.id}/vocabularies`),
    },
    {
      hideParent: Boolean(scope),
      vocabularyCounts: canSeeVocabulary
        ? new Map(
            (countsQuery.data?.data ?? []).map((row) => [
              row.questionId,
              row.count,
            ]),
          )
        : undefined,
    },
  )

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const showCategory = !scope && query.part === PART_KIND.TWO

  return (
    <div className='min-w-0 space-y-6'>
      {!scope && (
        <>
          <PageHeader
            title='Quản lý câu hỏi'
            description='Thêm câu hỏi Part 1, cue card Part 2 và câu hỏi Part 3 dưới dạng bản nháp, kích hoạt khi đã soát lại, tạm dừng hoặc xóa bản nháp, và nhập nhanh từ JSON.'
          />

          <Tabs
            value={String(query.part)}
            onValueChange={(value) =>
              filters.setPart(Number(value) as PartKind)
            }
          >
            <TabsList>
              {PART_TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </>
      )}

      <FilterBar
        searchPlaceholder='Tìm theo nội dung câu hỏi...'
        actions={
          <>
            {scope && (
              <HasPermission permission={PERMISSION.QUESTION.UPDATE}>
                <Button
                  variant='outline'
                  onClick={() => requestActivateAll(scope)}
                >
                  <CheckCheck className='size-4' />
                  Kích hoạt tất cả bản nháp
                </Button>
              </HasPermission>
            )}
            <HasPermission permission={PERMISSION.QUESTION.CREATE}>
              <Button
                onClick={openCreate}
                disabled={addDisabledReason !== undefined}
                title={addDisabledReason}
              >
                <Plus className='size-4' />
                Thêm câu hỏi
              </Button>
            </HasPermission>
          </>
        }
      >
        {showTopicFilter && (
          <SearchSelect
            id='filter-topic'
            className='w-56'
            value={query.topicId}
            selectedLabel={
              query.topicId
                ? (firstRow?.topicName ?? 'Chủ đề đã chọn')
                : undefined
            }
            onClear={() => filters.setFilter('topicId', ALL_FILTER)}
            clearLabel='Bỏ lọc chủ đề'
            options={(topicsQuery.data?.data ?? []).map((topic) => ({
              id: topic.id,
              label: topic.name,
            }))}
            search={topicSearch}
            onSearchChange={setTopicSearch}
            onSelect={(option) => filters.setFilter('topicId', option.id)}
            isLoading={topicsQuery.isLoading}
            placeholder='Tìm chủ đề'
            emptyText='Không tìm thấy chủ đề.'
          />
        )}
        {showCategory && (
          <Select
            value={query.category ?? ALL_FILTER}
            onValueChange={(value) => filters.setFilter('category', value)}
          >
            <SelectTrigger className='w-40' aria-label='Nhóm cue card'>
              <SelectValue placeholder='Nhóm' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_FILTER}>Tất cả nhóm</SelectItem>
              {Object.values(PART2_CATEGORY_OPTIONS).map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {showCategory && (
          <DifficultyFilter
            value={query.difficulty}
            onChange={(value) => filters.setFilter('difficulty', value)}
          />
        )}
        <Select
          value={query.status ?? ALL_FILTER}
          onValueChange={(value) => filters.setFilter('status', value)}
        >
          <SelectTrigger className='w-40' aria-label='Trạng thái'>
            <SelectValue placeholder='Trạng thái' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_FILTER}>Tất cả trạng thái</SelectItem>
            {Object.values(CONTENT_STATUS).map((status) => (
              <SelectItem key={status} value={status}>
                {CONTENT_STATUS_LABEL[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterBar>

      {isError ? (
        <EmptyState
          title='Không tải được dữ liệu'
          action={
            <Button onClick={() => refetch()} variant='outline' size='sm'>
              Thử lại
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={columns}
          data={questions}
          meta={data?.meta}
          isLoading={isLoading}
          emptyTitle={
            filters.hasFilter
              ? 'Không có câu hỏi phù hợp'
              : 'Chưa có câu hỏi nào'
          }
          emptyDescription={
            filters.hasFilter
              ? 'Thử đổi từ khóa hoặc bộ lọc.'
              : 'Thêm câu hỏi hoặc nhập từ JSON.'
          }
        />
      )}

      <QuestionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        question={editing}
        initialPart={filters.part}
        lockedTopic={
          scope?.part === PART_KIND.ONE
            ? { id: scope.topicId, label: parentLabel ?? 'Chủ đề' }
            : undefined
        }
        lockedCueCard={
          scope?.part === PART_KIND.THREE
            ? { id: scope.parentId, label: parentLabel ?? 'Cue card' }
            : undefined
        }
      />
      <ConfirmDialog {...confirmProps} />
      <ConfirmDialog {...deleteProps} />
      <ConfirmDialog {...activateAllProps} />
    </div>
  )
}
