'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { Plus, Tag } from 'lucide-react'
import { useState } from 'react'
import { useThemeOptions } from '../../hooks/use-theme-options'
import { useTopicActions } from '../../hooks/use-topic-actions'
import {
  TOPIC_FILTER_KEYS,
  useTopicFilters,
} from '../../hooks/use-topic-filters'
import {
  CONTENT_DIFFICULTY_OPTIONS,
  CONTENT_STATUS_OPTIONS,
} from '../../question-bank.constants'
import { useTopicListQuery } from '../../question-bank.query'
import type { TopicType } from '../../question-bank.type'
import { getTopicColumns } from './topic-columns'
import { TopicFormDialog } from './topic-form-dialog'

export function TopicListView() {
  const router = useRouter()
  const { data, isLoading, isError, refetch } =
    useTopicListQuery(useTopicFilters())
  const { toggleStatus, remove, confirmProps } = useTopicActions()
  const { canChoose, filterOptions } = useThemeOptions()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<TopicType | null>(null)

  const openForm = (topic: TopicType | null) => {
    setEditing(topic)
    setFormOpen(true)
  }

  const columns = getTopicColumns({
    onEdit: openForm,
    onToggleStatus: toggleStatus,
    onDelete: remove,
    onViewQuestions: (topic) => router.push(`${route.adminTopics}/${topic.id}`),
  })

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Chủ đề'
        description='Chủ đề Part 1, dùng lại được cho nhiều bộ đề.'
        actions={
          <HasPermission permission={PERMISSION.TOPIC.CREATE}>
            <Button size='touch' onClick={() => openForm(null)}>
              <Plus />
              Thêm chủ đề
            </Button>
          </HasPermission>
        }
      />

      <FilterBar searchPlaceholder='Tìm chủ đề'>
        <FilterSelect
          param='status'
          label='Trạng thái'
          allLabel='Mọi trạng thái'
          options={CONTENT_STATUS_OPTIONS}
        />
        <FilterSelect
          param='difficulty'
          label='Độ khó'
          allLabel='Mọi độ khó'
          options={CONTENT_DIFFICULTY_OPTIONS}
        />
        {canChoose && (
          <FilterSelect
            param='themeId'
            label='Chủ đề lớn'
            allLabel='Mọi chủ đề lớn'
            options={filterOptions}
          />
        )}
      </FilterBar>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun='chủ đề'
        filterKeys={TOPIC_FILTER_KEYS}
        emptyIcon={<Tag />}
        emptyDescription='Thêm chủ đề để nhóm các câu hỏi Part 1.'
      />

      <TopicFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        topic={editing}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
