'use client'

import { useBreadcrumbLabel } from '@/components/layout/breadcrumb-label'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CONTENT_STATUS } from '@/constants'
import { CONTENT_STATUS_LABEL } from '@/features/question-bank/question-bank.constants'
import { useQuestionQuery } from '@/features/question-bank/question-bank.query'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { Pencil, Plus, Unlink } from 'lucide-react'
import { useState } from 'react'
import { useVocabularyFilters } from '../../hooks/use-vocabulary-filters'
import { VOCABULARY_PERMISSION } from '../../vocabulary.constants'
import {
  useUnlinkWordMutation,
  useVocabularyListQuery,
} from '../../vocabulary.query'
import type { AdminVocabulary } from '../../vocabulary.type'
import { getVocabularyColumns } from './vocabulary-columns'
import { VocabularyFilters } from './vocabulary-filters'
import { VocabularyFormDialog } from './vocabulary-form-dialog'

const NOT_FOUND = 'Không tìm thấy câu hỏi'

export function QuestionVocabularyView({ questionId }: { questionId: string }) {
  const questionQuery = useQuestionQuery(questionId)
  const question = questionQuery.data?.data
  const filters = useVocabularyFilters(questionId)
  const { data, isLoading, isError, refetch } = useVocabularyListQuery(
    filters.query,
  )
  const unlinkMutation = useUnlinkWordMutation()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminVocabulary | null>(null)
  useBreadcrumbLabel(
    question?.content ?? (questionQuery.isLoading ? undefined : NOT_FOUND),
  )

  const { request: requestRemove, confirmProps } =
    useConfirmAction<AdminVocabulary>({
      describe: (word) => ({
        title: 'Gỡ từ khỏi câu hỏi',
        description: `Chỉ gỡ liên kết. "${word.text}" vẫn còn trong kho và ở các câu khác.`,
        confirmLabel: 'Gỡ',
        failure: 'Không thể gỡ từ vựng',
        variant: 'destructive',
      }),
      run: (word) => unlinkMutation.mutateAsync({ id: word.id, questionId }),
    })

  if (questionQuery.isLoading) {
    return (
      <div className='space-y-6'>
        <Skeleton className='h-8 w-64' />
        <Skeleton className='h-64 w-full' />
      </div>
    )
  }

  if (questionQuery.isError || !question) {
    return <EmptyState title={NOT_FOUND} />
  }

  const isDraft = question.status === CONTENT_STATUS.DRAFT
  const disabledReason = isDraft
    ? 'Kích hoạt câu hỏi trước khi thêm từ vựng'
    : undefined
  const firstIndex = ((data?.meta?.page ?? 1) - 1) * (data?.meta?.limit ?? 0)
  const columns = getVocabularyColumns(firstIndex, (word) => [
    {
      label: 'Chỉnh sửa',
      icon: Pencil,
      permission: VOCABULARY_PERMISSION.UPDATE,
      onClick: () => {
        setEditing(word)
        setFormOpen(true)
      },
    },
    {
      label: 'Gỡ khỏi câu hỏi',
      icon: Unlink,
      permission: VOCABULARY_PERMISSION.UPDATE,
      onClick: () => requestRemove(word),
    },
  ])

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title={question.content}
        description='Từ vựng gợi ý của câu hỏi này.'
        actions={
          <StatusBadge
            status={question.status}
            label={CONTENT_STATUS_LABEL[question.status]}
          />
        }
      />

      <FilterBar
        searchPlaceholder='Tìm theo từ, nghĩa hoặc ví dụ...'
        actions={
          <HasPermission
            permission={[
              VOCABULARY_PERMISSION.CREATE,
              VOCABULARY_PERMISSION.UPDATE,
            ]}
            mode='any'
          >
            <Button
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
              disabled={isDraft}
              title={disabledReason}
            >
              <Plus className='size-4' />
              Thêm từ vựng
            </Button>
          </HasPermission>
        }
      >
        <VocabularyFilters filters={filters} />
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
            filters.hasFilter
              ? 'Không có từ phù hợp'
              : 'Câu hỏi chưa có từ vựng'
          }
          emptyDescription={
            filters.hasFilter
              ? 'Thử đổi từ khóa hoặc bộ lọc.'
              : 'Tạo từ mới, chọn từ có sẵn hoặc nhập từ JSON.'
          }
        />
      )}

      <VocabularyFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        word={editing}
        questionId={questionId}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
