'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CONTENT_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTopicFilters } from '../../hooks/use-topic-filters'
import { CONTENT_STATUS_LABEL } from '../../question-bank.constants'
import {
  useDeleteTopicMutation,
  useSetTopicStatusMutation,
  useTopicListQuery,
} from '../../question-bank.query'
import type { TopicType } from '../../question-bank.type'
import { ALL_FILTER, NEXT_STATUS } from '../../question-bank.util'
import { DifficultyFilter } from './difficulty-filter'
import { getTopicColumns } from './topic-columns'
import { TopicFormDialog } from './topic-form-dialog'

export function TopicListView() {
  const router = useRouter()
  const filters = useTopicFilters()
  const { data, isLoading, isError, refetch } = useTopicListQuery(filters.query)
  const statusMutation = useSetTopicStatusMutation()
  const deleteMutation = useDeleteTopicMutation()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<TopicType | null>(null)

  const { request, confirmProps } = useConfirmAction<TopicType>({
    describe: (topic) => {
      const turnOff = topic.status === CONTENT_STATUS.ACTIVE
      return turnOff
        ? {
            title: 'Tạm dừng chủ đề',
            description: `Học viên sẽ không còn thấy chủ đề "${topic.name}" và các câu Part 1 của chủ đề sẽ không còn trong danh sách forecast. Các câu hỏi vẫn giữ trạng thái riêng.`,
            confirmLabel: 'Tạm dừng',
            failure: 'Không thể tạm dừng chủ đề',
            variant: 'destructive',
          }
        : {
            title: 'Kích hoạt chủ đề',
            description:
              topic.status === CONTENT_STATUS.DRAFT
                ? `Chủ đề "${topic.name}" sẽ được kích hoạt, hiển thị cho học viên và nhận được câu hỏi Part 1.`
                : `Chủ đề "${topic.name}" sẽ hiển thị lại cho học viên.`,
            confirmLabel: 'Kích hoạt',
            failure: 'Không thể kích hoạt chủ đề',
          }
    },
    run: (topic) =>
      statusMutation.mutateAsync({
        id: topic.id,
        body: { status: NEXT_STATUS[topic.status] },
      }),
  })

  const { request: requestDelete, confirmProps: deleteProps } =
    useConfirmAction<TopicType>({
      describe: (topic) => ({
        title: 'Xóa bản nháp chủ đề',
        description: `Chủ đề "${topic.name}" sẽ bị xóa vĩnh viễn và không thể khôi phục.`,
        confirmLabel: 'Xóa',
        failure: 'Không thể xóa chủ đề',
        variant: 'destructive',
      }),
      run: (topic) => deleteMutation.mutateAsync(topic.id),
    })

  const topics = data?.data ?? []
  const firstIndex = ((data?.meta?.page ?? 1) - 1) * (data?.meta?.limit ?? 0)
  const columns = getTopicColumns(firstIndex, {
    onEdit: (item) => {
      setEditing(item)
      setFormOpen(true)
    },
    onToggleStatus: request,
    onDelete: requestDelete,
    onViewQuestions: (item) => router.push(`${route.adminTopics}/${item.id}`),
  })

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Quản lý chủ đề'
        description='Thêm chủ đề Part 1 dưới dạng bản nháp, kích hoạt khi đã soát lại, đổi tên hoặc độ khó, tạm dừng hoặc xóa bản nháp.'
      />

      <FilterBar
        searchPlaceholder='Tìm theo tên chủ đề...'
        actions={
          <HasPermission permission={PERMISSION.TOPIC.CREATE}>
            <Button
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              <Plus className='size-4' />
              Thêm chủ đề
            </Button>
          </HasPermission>
        }
      >
        <DifficultyFilter
          value={filters.query.difficulty}
          onChange={(value) => filters.setFilter('difficulty', value)}
        />
        <Select
          value={filters.query.status ?? ALL_FILTER}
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
          data={topics}
          meta={data?.meta}
          isLoading={isLoading}
          emptyTitle={
            filters.hasFilter ? 'Không có chủ đề phù hợp' : 'Chưa có chủ đề nào'
          }
          emptyDescription={
            filters.hasFilter
              ? 'Thử đổi từ khóa hoặc bộ lọc.'
              : 'Thêm chủ đề để nhóm các câu hỏi Part 1.'
          }
        />
      )}

      <TopicFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        topic={editing}
      />
      <ConfirmDialog {...confirmProps} />
      <ConfirmDialog {...deleteProps} />
    </div>
  )
}
