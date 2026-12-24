'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowActions } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { BookA, Check, Eye, Pause, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  useVocabularyFilters,
  WORD_FILTER_KEYS,
} from '../../hooks/use-vocabulary-filters'
import { useWordActions } from '../../hooks/use-word-actions'
import {
  VOCABULARY_CEFR_OPTIONS,
  VOCABULARY_STATUS,
  VOCABULARY_STATUS_OPTIONS,
  VOCABULARY_TYPE_OPTIONS,
} from '../../vocabulary.constants'
import { useVocabularyListQuery } from '../../vocabulary.query'
import type { AdminVocabulary } from '../../vocabulary.type'
import { getWordColumns } from './vocabulary-columns'
import { VocabularyFormDialog } from './vocabulary-form-dialog'

export function VocabularyListView() {
  const router = useRouter()
  const { data, isLoading, isError, refetch } = useVocabularyListQuery(
    useVocabularyFilters(),
  )
  const { toggleStatus, remove, confirmProps } = useWordActions()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminVocabulary | null>(null)

  const openForm = (word: AdminVocabulary | null) => {
    setEditing(word)
    setFormOpen(true)
  }

  const columns: DataTableColumn<AdminVocabulary>[] = [
    ...getWordColumns(),
    {
      id: 'questions',
      header: 'Câu hỏi',
      wideOnly: true,
      cell: (word) => word.questionIds.length,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (word) => <StatusBadge status={word.status} />,
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (word) => {
        const isActive = word.status === VOCABULARY_STATUS.ACTIVE
        return (
          <RowActions
            ariaLabel={`Tùy chọn của ${word.text}`}
            items={[
              {
                label: 'Sửa',
                icon: Pencil,
                permission: PERMISSION.VOCABULARY.UPDATE,
                onClick: () => openForm(word),
              },
              {
                label: 'Xem câu hỏi',
                icon: Eye,
                permission: PERMISSION.QUESTION.LIST,
                onClick: () =>
                  router.push(`${route.adminVocabularies}/${word.id}`),
              },
              {
                label: isActive ? 'Tạm dừng' : 'Kích hoạt',
                icon: isActive ? Pause : Check,
                permission: PERMISSION.VOCABULARY.UPDATE,
                onClick: () => toggleStatus(word),
              },
              {
                label: 'Xóa từ',
                icon: Trash2,
                permission: PERMISSION.VOCABULARY.DELETE,
                variant: 'destructive',
                onClick: () => remove(word),
              },
            ]}
          />
        )
      },
    },
  ]

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Từ vựng'
        description='Một từ gắn được cho nhiều câu hỏi.'
        actions={
          <HasPermission permission={PERMISSION.VOCABULARY.CREATE}>
            <Button size='touch' onClick={() => openForm(null)}>
              <Plus />
              Thêm từ
            </Button>
          </HasPermission>
        }
      />

      <FilterBar searchPlaceholder='Tìm từ hoặc nghĩa'>
        <FilterSelect
          param='type'
          label='Loại từ'
          allLabel='Mọi loại từ'
          options={VOCABULARY_TYPE_OPTIONS}
        />
        <FilterSelect
          param='cefr'
          label='Trình độ'
          allLabel='Mọi trình độ'
          options={VOCABULARY_CEFR_OPTIONS}
        />
        <FilterSelect
          param='status'
          label='Trạng thái'
          allLabel='Mọi trạng thái'
          options={VOCABULARY_STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun='từ'
        filterKeys={WORD_FILTER_KEYS}
        emptyIcon={<BookA />}
        emptyDescription='Thêm từng từ hoặc nhập nhiều từ từ JSON.'
      />

      <VocabularyFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        word={editing}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
