'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import {
  CONTENT_STATUS,
  PART2_CATEGORY_OPTIONS,
  PART_KIND,
  type PartKind,
} from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { BookText, ListTree, Pencil } from 'lucide-react'
import {
  CONTENT_DIFFICULTY_LABEL,
  CONTENT_STATUS_LABEL,
} from '../../question-bank.constants'
import type { QuestionType } from '../../question-bank.type'
import { getLifecycleItems } from './lifecycle-actions'

interface QuestionColumnHandlers {
  onEdit: (question: QuestionType) => void
  onToggleStatus: (question: QuestionType) => void
  onDelete: (question: QuestionType) => void
  onViewPart3: (question: QuestionType) => void
  onViewVocabulary: (question: QuestionType) => void
}

const getQuestionActionItems = (
  question: QuestionType,
  handlers: QuestionColumnHandlers,
): RowActionItem[] => {
  const isCueCard = question.part === PART_KIND.TWO

  return [
    {
      label: 'Chỉnh sửa',
      icon: Pencil,
      permission: PERMISSION.QUESTION.UPDATE,
      onClick: () => handlers.onEdit(question),
    },
    ...getLifecycleItems(question.status, PERMISSION.QUESTION, {
      onToggleStatus: () => handlers.onToggleStatus(question),
      onDelete: () => handlers.onDelete(question),
    }),
    {
      label: 'Xem câu Part 3',
      icon: ListTree,
      hidden: !isCueCard,
      separatorBefore: true,
      onClick: () => handlers.onViewPart3(question),
    },
    {
      label: 'Xem từ vựng',
      icon: BookText,
      permission: PERMISSION.VOCABULARY.LIST,
      hidden: question.status === CONTENT_STATUS.DRAFT,
      separatorBefore: !isCueCard,
      onClick: () => handlers.onViewVocabulary(question),
    },
  ]
}

const PARENT_HEADER = {
  [PART_KIND.ONE]: 'Chủ đề',
  [PART_KIND.THREE]: 'Cue card',
} as const

export const getQuestionColumns = (
  part: PartKind,
  firstIndex: number,
  handlers: QuestionColumnHandlers,
  {
    hideParent = false,
    vocabularyCounts,
  }: { hideParent?: boolean; vocabularyCounts?: Map<string, number> } = {},
): DataTableColumn<QuestionType>[] => {
  const isCueCard = part === PART_KIND.TWO

  const columns: (DataTableColumn<QuestionType> | false)[] = [
    {
      id: 'index',
      header: '#',
      headerClassName: 'w-12 text-center',
      cellClassName: 'text-muted-foreground text-center',
      cell: (_, index) => firstIndex + index + 1,
    },
    {
      id: 'content',
      header: isCueCard ? 'Cue card' : 'Nội dung',
      cellClassName: 'min-w-72 whitespace-normal break-words',
      cell: (question) => (
        <span
          className={
            question.status === CONTENT_STATUS.ACTIVE
              ? 'font-medium'
              : 'text-muted-foreground font-medium'
          }
        >
          {question.content}
        </span>
      ),
    },
    !isCueCard &&
      !hideParent && {
        id: 'parent',
        header: PARENT_HEADER[part],
        cellClassName: 'max-w-md truncate text-muted-foreground',
        cell: (question) => question.topicName ?? question.parentContent ?? '—',
      },
    isCueCard && {
      id: 'category',
      header: 'Nhóm',
      cell: (question) =>
        question.category ? (
          <Badge variant='secondary'>
            {PART2_CATEGORY_OPTIONS[question.category].label}
          </Badge>
        ) : (
          '—'
        ),
    },
    isCueCard && {
      id: 'difficulty',
      header: 'Độ khó',
      cell: (question) =>
        question.difficulty ? (
          <Badge variant='outline'>
            {CONTENT_DIFFICULTY_LABEL[question.difficulty]}
          </Badge>
        ) : (
          '—'
        ),
    },
    isCueCard && {
      id: 'bullets',
      header: 'Gợi ý',
      cell: (question) => question.bulletPoints?.length ?? 0,
    },
    vocabularyCounts !== undefined && {
      id: 'vocabulary',
      header: 'Từ vựng',
      cell: (question) => vocabularyCounts.get(question.id) ?? '—',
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
        <RowActions items={getQuestionActionItems(question, handlers)} />
      ),
    },
  ]

  return columns.filter(
    (column): column is DataTableColumn<QuestionType> => column !== false,
  )
}
