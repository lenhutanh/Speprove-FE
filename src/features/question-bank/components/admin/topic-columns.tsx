'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions } from '@/components/shared/row-actions'
import { RowLink } from '@/components/shared/row-link'
import { StatusBadge } from '@/components/shared/status-badge'
import { PERMISSION } from '@/constants/permission'
import route from '@/routes'
import { Eye, Pencil } from 'lucide-react'
import type { TopicType } from '../../question-bank.type'
import { DifficultyBadge } from './difficulty-badge'
import { getLifecycleItems } from './lifecycle-actions'

interface TopicColumnHandlers {
  onEdit: (topic: TopicType) => void
  onToggleStatus: (topic: TopicType) => void
  onDelete: (topic: TopicType) => void
  onViewQuestions: (topic: TopicType) => void
}

export const getTopicColumns = (
  handlers: TopicColumnHandlers,
): DataTableColumn<TopicType>[] => [
  {
    id: 'name',
    header: 'Chủ đề',
    cell: (topic) => (
      <RowLink href={`${route.adminTopics}/${topic.id}`}>{topic.name}</RowLink>
    ),
  },
  {
    id: 'theme',
    header: 'Chủ đề lớn',
    wideOnly: true,
    cell: ({ theme }) =>
      theme?.name ?? <span className='text-muted-foreground'>Chưa có</span>,
  },
  {
    id: 'questions',
    header: 'Câu hỏi',
    wideOnly: true,
    cell: (topic) => topic.questionCount ?? 0,
  },
  {
    id: 'difficulty',
    header: 'Độ khó',
    wideOnly: true,
    cell: (topic) => <DifficultyBadge value={topic.difficulty} />,
  },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: (topic) => <StatusBadge status={topic.status} />,
  },
  {
    id: 'actions',
    header: <span className='sr-only'>Thao tác</span>,
    cell: (topic) => (
      <RowActions
        ariaLabel={`Tùy chọn của ${topic.name}`}
        items={[
          {
            label: 'Sửa',
            icon: Pencil,
            permission: PERMISSION.TOPIC.UPDATE,
            onClick: () => handlers.onEdit(topic),
          },
          {
            label: 'Xem câu hỏi',
            icon: Eye,
            permission: PERMISSION.QUESTION.LIST,
            onClick: () => handlers.onViewQuestions(topic),
          },
          ...getLifecycleItems(topic.status, PERMISSION.TOPIC, {
            onToggleStatus: () => handlers.onToggleStatus(topic),
            onDelete: () => handlers.onDelete(topic),
          }),
        ]}
      />
    ),
  },
]
