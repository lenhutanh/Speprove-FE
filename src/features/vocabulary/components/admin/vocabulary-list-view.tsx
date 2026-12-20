'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { QUESTION_PERMISSION } from '@/features/question-bank/question-bank.constants'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { ListTree, Pencil, Plus, Power, PowerOff, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useVocabularyFilters } from '../../hooks/use-vocabulary-filters'
import {
  VOCABULARY_PERMISSION,
  VOCABULARY_STATUS,
} from '../../vocabulary.constants'
import {
  useDeleteWordMutation,
  useSetWordStatusMutation,
  useVocabularyListQuery,
} from '../../vocabulary.query'
import type { AdminVocabulary } from '../../vocabulary.type'
import { getVocabularyColumns } from './vocabulary-columns'
import { VocabularyFilters } from './vocabulary-filters'
import { VocabularyFormDialog } from './vocabulary-form-dialog'

export function VocabularyListView() {
  const router = useRouter()
  const filters = useVocabularyFilters()
  const { data, isLoading, isError, refetch } = useVocabularyListQuery(
    filters.query,
  )
  const statusMutation = useSetWordStatusMutation()
  const deleteMutation = useDeleteWordMutation()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminVocabulary | null>(null)

  const { request, confirmProps } = useConfirmAction<AdminVocabulary>({
    describe: (word) =>
      word.status === VOCABULARY_STATUS.ACTIVE
        ? {
            title: 'Tạm dừng từ vựng',
            description: `Học viên sẽ không còn thấy "${word.text}" ở bất kỳ câu hỏi nào.`,
            confirmLabel: 'Tạm dừng',
            failure: 'Không thể tạm dừng từ vựng',
            variant: 'destructive',
          }
        : {
            title: 'Kích hoạt từ vựng',
            description: `"${word.text}" sẽ hiển thị lại cho học viên.`,
            confirmLabel: 'Kích hoạt',
            failure: 'Không thể kích hoạt từ vựng',
          },
    run: (word) =>
      statusMutation.mutateAsync({
        id: word.id,
        status:
          word.status === VOCABULARY_STATUS.ACTIVE
            ? VOCABULARY_STATUS.INACTIVE
            : VOCABULARY_STATUS.ACTIVE,
      }),
  })

  const { request: requestDelete, confirmProps: deleteProps } =
    useConfirmAction<AdminVocabulary>({
      describe: (word) => ({
        title: 'Xóa từ vựng',
        description: `"${word.text}" sẽ bị gỡ khỏi mọi câu hỏi và không thể khôi phục.`,
        confirmLabel: 'Xóa',
        failure: 'Không thể xóa từ vựng',
        variant: 'destructive',
      }),
      run: (word) => deleteMutation.mutateAsync(word.id),
    })

  const firstIndex = ((data?.meta?.page ?? 1) - 1) * (data?.meta?.limit ?? 0)
  const columns = getVocabularyColumns(
    firstIndex,
    (word) => {
      const active = word.status === VOCABULARY_STATUS.ACTIVE
      return [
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
          label: active ? 'Tạm dừng' : 'Kích hoạt',
          icon: active ? PowerOff : Power,
          permission: VOCABULARY_PERMISSION.UPDATE,
          onClick: () => request(word),
        },
        {
          label: 'Xóa',
          icon: Trash2,
          permission: VOCABULARY_PERMISSION.DELETE,
          variant: 'destructive',
          onClick: () => requestDelete(word),
        },
        {
          label: 'Xem câu hỏi',
          icon: ListTree,
          permission: QUESTION_PERMISSION.LIST,
          separatorBefore: true,
          onClick: () => router.push(`${route.adminVocabularies}/${word.id}`),
        },
      ]
    },
    { showQuestionCount: true },
  )

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Quản lý từ vựng'
        description='Kho từ dùng chung: một từ có thể gắn cho nhiều câu hỏi.'
      />

      <FilterBar
        searchPlaceholder='Tìm theo từ, nghĩa hoặc ví dụ...'
        actions={
          <HasPermission permission={VOCABULARY_PERMISSION.CREATE}>
            <Button
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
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
            filters.hasFilter ? 'Không có từ phù hợp' : 'Chưa có từ vựng nào'
          }
          emptyDescription={
            filters.hasFilter
              ? 'Thử đổi từ khóa hoặc bộ lọc.'
              : 'Thêm từ vào kho hoặc nhập từ trang của một câu hỏi.'
          }
        />
      )}

      <VocabularyFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        word={editing}
      />
      <ConfirmDialog {...confirmProps} />
      <ConfirmDialog {...deleteProps} />
    </div>
  )
}
