'use client'

import { useBreadcrumbLabel } from '@/components/layout/breadcrumb-label'
import { BankPickerDialog } from '@/components/shared/bank-picker-dialog'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowActions } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { CONTENT_STATUS, DEFAULT_PAGE_SIZE, PART_KIND } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import {
  BANK_PICKER_LIMIT,
  CONTENT_STATUS_LABEL,
} from '@/features/question-bank/question-bank.constants'
import { useQuestionListQuery } from '@/features/question-bank/question-bank.query'
import type { QuestionType } from '@/features/question-bank/question-bank.type'
import { useDebounce, useQueryParams } from '@/hooks'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { Plus, Unlink } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { VOCABULARY_STATUS_LABEL } from '../../vocabulary.constants'
import {
  useLinkWordsMutation,
  useUnlinkWordMutation,
  useVocabularyDetailQuery,
  useWordQuestionsQuery,
} from '../../vocabulary.query'

const NOT_FOUND = 'Không tìm thấy từ vựng'
const PARTS = Object.values(PART_KIND)

export function WordQuestionView({ wordId }: { wordId: string }) {
  const wordQuery = useVocabularyDetailQuery(wordId)
  const word = wordQuery.data?.data
  const { paramsObj, setQueryParams } = useQueryParams()

  const search = paramsObj.search?.trim() || undefined
  const part = PARTS.find((item) => String(item) === paramsObj.part)
  const status = Object.values(CONTENT_STATUS).find(
    (item) => item === paramsObj.status,
  )
  const page = Number(paramsObj.page)
  const { data, isLoading, isError, refetch } = useWordQuestionsQuery(wordId, {
    search,
    part,
    status,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
    limit: DEFAULT_PAGE_SIZE,
  })
  const hasFilter = Boolean(search || part || status)
  const linkMutation = useLinkWordsMutation()
  const unlinkMutation = useUnlinkWordMutation()

  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerSearch, setPickerSearch] = useState('')
  const [pickerPart, setPickerPart] = useState('ALL')
  const [pickerPage, setPickerPage] = useState(1)
  const debouncedSearch = useDebounce(pickerSearch, 500)
  const bankQuery = useQuestionListQuery(
    {
      search: debouncedSearch || undefined,
      part: PARTS.find((item) => String(item) === pickerPart),
      page: pickerPage,
      limit: BANK_PICKER_LIMIT,
    },
    pickerOpen,
  )

  useBreadcrumbLabel(
    word?.text ?? (wordQuery.isLoading ? undefined : NOT_FOUND),
  )

  const { request: requestRemove, confirmProps } =
    useConfirmAction<QuestionType>({
      describe: () => ({
        title: 'Gỡ câu hỏi khỏi từ',
        description: 'Chỉ gỡ liên kết. Câu hỏi và từ vựng đều được giữ lại.',
        confirmLabel: 'Gỡ',
        failure: 'Không thể gỡ câu hỏi',
        variant: 'destructive',
      }),
      run: (question) =>
        unlinkMutation.mutateAsync({ id: wordId, questionId: question.id }),
    })

  const linkQuestions = async (questionIds: string[]) => {
    try {
      const { linked } = (
        await linkMutation.mutateAsync({
          vocabularyIds: [wordId],
          questionIds,
        })
      ).data
      toast.success(`Đã gắn ${linked} câu hỏi`)
      setPickerOpen(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể gắn câu hỏi',
      )
    }
  }

  if (wordQuery.isLoading) {
    return (
      <div className='space-y-6'>
        <Skeleton className='h-8 w-64' />
        <Skeleton className='h-64 w-full' />
      </div>
    )
  }

  if (wordQuery.isError || !word) {
    return <EmptyState title={NOT_FOUND} />
  }

  const firstIndex = ((data?.meta?.page ?? 1) - 1) * (data?.meta?.limit ?? 0)
  const columns: DataTableColumn<QuestionType>[] = [
    {
      id: 'index',
      header: '#',
      headerClassName: 'w-12 text-center',
      cellClassName: 'text-muted-foreground text-center',
      cell: (_, index) => firstIndex + index + 1,
    },
    {
      id: 'content',
      header: 'Nội dung',
      cellClassName: 'min-w-72 whitespace-normal break-words',
      cell: (question) => (
        <span className='font-medium'>{question.content}</span>
      ),
    },
    {
      id: 'part',
      header: 'Part',
      cell: (question) => `Part ${question.part}`,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (question) => (
        <StatusBadge
          status={question.status}
          label={CONTENT_STATUS_LABEL[question.status]}
        />
      ),
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      headerClassName: 'w-12',
      cell: (question) => (
        <RowActions
          items={[
            {
              label: 'Gỡ khỏi từ này',
              icon: Unlink,
              permission: PERMISSION.VOCABULARY.UPDATE,
              onClick: () => requestRemove(question),
            },
          ]}
        />
      ),
    },
  ]

  const setFilter = (key: 'part' | 'status', value: string) =>
    setQueryParams({ [key]: value === 'ALL' ? null : value }, { replace: true })

  const partOptions = PARTS.map((item) => (
    <SelectItem key={item} value={String(item)}>
      Part {item}
    </SelectItem>
  ))

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title={word.text}
        description={word.meaning}
        actions={
          <StatusBadge
            status={word.status}
            label={VOCABULARY_STATUS_LABEL[word.status]}
          />
        }
      />

      <FilterBar
        searchPlaceholder='Tìm theo nội dung câu hỏi...'
        actions={
          <HasPermission permission={PERMISSION.VOCABULARY.UPDATE}>
            <Button
              onClick={() => {
                setPickerSearch('')
                setPickerPart('ALL')
                setPickerPage(1)
                setPickerOpen(true)
              }}
            >
              <Plus className='size-4' />
              Thêm câu hỏi
            </Button>
          </HasPermission>
        }
      >
        <Select
          value={part ? String(part) : 'ALL'}
          onValueChange={(value) => setFilter('part', value)}
        >
          <SelectTrigger className='w-40' aria-label='Part'>
            <SelectValue placeholder='Part' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='ALL'>Tất cả Part</SelectItem>
            {partOptions}
          </SelectContent>
        </Select>
        <Select
          value={status ?? 'ALL'}
          onValueChange={(value) => setFilter('status', value)}
        >
          <SelectTrigger className='w-40' aria-label='Trạng thái'>
            <SelectValue placeholder='Trạng thái' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='ALL'>Tất cả trạng thái</SelectItem>
            {Object.values(CONTENT_STATUS).map((item) => (
              <SelectItem key={item} value={item}>
                {CONTENT_STATUS_LABEL[item]}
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
          data={data?.data ?? []}
          meta={data?.meta}
          isLoading={isLoading}
          emptyTitle={
            hasFilter ? 'Không có câu hỏi phù hợp' : 'Từ này chưa gắn câu nào'
          }
          emptyDescription={
            hasFilter
              ? 'Thử đổi từ khóa hoặc bộ lọc.'
              : 'Thêm câu hỏi để học viên thấy từ này.'
          }
        />
      )}

      <BankPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        title='Thêm câu hỏi'
        searchPlaceholder='Tìm nội dung câu hỏi...'
        filter={
          <Select
            value={pickerPart}
            onValueChange={(value) => {
              setPickerPart(value)
              setPickerPage(1)
            }}
          >
            <SelectTrigger className='w-32' aria-label='Lọc Part'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='ALL'>Tất cả Part</SelectItem>
              {partOptions}
            </SelectContent>
          </Select>
        }
        options={(bankQuery.data?.data ?? []).map((question) => ({
          id: question.id,
          label: question.content,
          meta: (
            <span className='text-muted-foreground text-xs'>
              Part {question.part}
            </span>
          ),
          disabledReason:
            question.status === CONTENT_STATUS.DRAFT ? 'Bản nháp' : undefined,
        }))}
        existingIds={new Set(word.questionIds)}
        isLoading={bankQuery.isLoading}
        isSubmitting={linkMutation.isPending}
        searchValue={pickerSearch}
        onSearchChange={(value) => {
          setPickerSearch(value)
          setPickerPage(1)
        }}
        meta={bankQuery.data?.meta}
        onPageChange={setPickerPage}
        onConfirm={linkQuestions}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
