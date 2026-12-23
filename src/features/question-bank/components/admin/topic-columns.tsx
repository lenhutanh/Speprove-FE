'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { PERMISSION } from '@/constants/permission'
import { formatDate } from '@/utils/date.util'
import { ListTree, Pencil } from 'lucide-react'
import {
  CONTENT_DIFFICULTY_LABEL,
  CONTENT_STATUS_LABEL,
} from '../../question-bank.constants'
import type { TopicType } from '../../question-bank.type'
import { getLifecycleItems } from './lifecycle-actions'

interface TopicColumnHandlers {
  onEdit: (topic: TopicType) => void
  onToggleStatus: (topic: TopicType) => void
  onDelete: (topic: TopicType) => void
  onViewQuestions: (topic: TopicType) => void
}

const getTopicActionItems = (
  topic: TopicType,
  handlers: TopicColumnHandlers,
): RowActionItem[] => {
  return [
    {
      label: 'Chỉnh sửa',
      icon: Pencil,
      permission: PERMISSION.TOPIC.UPDATE,
      onClick: () => handlers.onEdit(topic),
    },
    ...getLifecycleItems(topic.status, PERMISSION.TOPIC, {
      onToggleStatus: () => handlers.onToggleStatus(topic),
      onDelete: () => handlers.onDelete(topic),
    }),
    {
      label: 'Xem câu hỏi',
      icon: ListTree,
      permission: PERMISSION.QUESTION.LIST,
      separatorBefore: true,
      onClick: () => handlers.onViewQuestions(topic),
    },
  ]
}

export const getTopicColumns = (
  firstIndex: number,
  handlers: TopicColumnHandlers,
): DataTableColumn<TopicType>[] => [
  {
    id: 'index',
    header: '#',
    headerClassName: 'w-12 text-center',
    cellClassName: 'text-muted-foreground text-center',
    cell: (_, index) => firstIndex + index + 1,
  },
  {
    id: 'name',
    header: 'Tên chủ đề',
    cell: (topic) => <span className='font-medium'>{topic.name}</span>,
  },
  {
    id: 'slug',
    header: 'Slug',
    cell: (topic) => (
      <span className='text-muted-foreground text-xs'>{topic.slug}</span>
    ),
  },
  {
    id: 'difficulty',
    header: 'Độ khó',
    cell: (topic) => (
      <Badge variant='outline'>
        {CONTENT_DIFFICULTY_LABEL[topic.difficulty]}
      </Badge>
    ),
  },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: (topic) => (
      <StatusBadge
        status={topic.status}
        label={CONTENT_STATUS_LABEL[topic.status]}
      />
    ),
  },
  {
    id: 'createdAt',
    header: 'Ngày tạo',
    cell: (topic) => formatDate(topic.createdAt),
  },
  {
    id: 'actions',
    header: <span className='sr-only'>Thao tác</span>,
    headerClassName: 'w-12',
    cell: (topic) => (
      <RowActions items={getTopicActionItems(topic, handlers)} />
    ),
  },
]
