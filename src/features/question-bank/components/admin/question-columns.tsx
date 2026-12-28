'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions } from '@/components/shared/row-actions'
import { RowLink } from '@/components/shared/row-link'
import { StatusBadge } from '@/components/shared/status-badge'
import { PART2_CATEGORY_OPTIONS, PART_KIND, type PartKind } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import route from '@/routes'
import { Eye, Pencil } from 'lucide-react'
import type { QuestionType } from '../../question-bank.type'
import { DifficultyBadge } from './difficulty-badge'
import { getLifecycleItems } from './lifecycle-actions'

interface QuestionColumnHandlers {
  onEdit: (question: QuestionType) => void
  onToggleStatus: (question: QuestionType) => void
  onDelete: (question: QuestionType) => void
  onView: (question: QuestionType) => void
}

interface QuestionColumnOptions {
  /** Inside one topic or cue card, where every row has the same parent */
  hideParent?: boolean
  /** Left out for an account that may not see the words */
  vocabularyCounts?: Map<string, number>
}

const PARENT_HEADER = {
  [PART_KIND.ONE]: 'Chủ đề',
  [PART_KIND.THREE]: 'Thuộc cue card',
} as const

/** A cue card opens its Part 3 questions, any other question opens its words. */
export const getQuestionHref = ({
  id,
  part,
}: {
  id: string
  part: PartKind
}) =>
  part === PART_KIND.TWO
    ? `${route.adminQuestions}/${id}`
    : `${route.adminQuestions}/${id}/vocabularies`

export const getQuestionColumns = (
  part: PartKind,
  handlers: QuestionColumnHandlers,
  { hideParent = false, vocabularyCounts }: QuestionColumnOptions = {},
): DataTableColumn<QuestionType>[] => {
  const isCueCard = part === PART_KIND.TWO
  const hasPage = isCueCard || vocabularyCounts !== undefined

  const columns: (DataTableColumn<QuestionType> | false)[] = [
    {
      id: 'content',
      header: isCueCard ? 'Cue card' : 'Câu hỏi',
      cell: (question) =>
        hasPage ? (
          <RowLink href={getQuestionHref(question)}>{question.content}</RowLink>
        ) : (
          question.content
        ),
    },
    !isCueCard &&
      !hideParent && {
        id: 'parent',
        header: PARENT_HEADER[part],
        wideOnly: true,
        cell: (question) => question.topicName ?? question.parentContent ?? '',
      },
    isCueCard && {
      id: 'theme',
      header: 'Chủ đề lớn',
      wideOnly: true,
      cell: ({ theme }) =>
        theme?.name ?? <span className='text-muted-foreground'>Chưa có</span>,
    },
    isCueCard && {
      id: 'category',
      header: 'Loại',
      wideOnly: true,
      cell: (question) =>
        question.category && PART2_CATEGORY_OPTIONS[question.category].label,
    },
    isCueCard && {
      id: 'difficulty',
      header: 'Độ khó',
      wideOnly: true,
      cell: (question) =>
        question.difficulty && <DifficultyBadge value={question.difficulty} />,
    },
    vocabularyCounts !== undefined && {
      id: 'vocabulary',
      header: 'Từ vựng',
      wideOnly: true,
      cell: (question) => vocabularyCounts.get(question.id) ?? 0,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (question) => <StatusBadge status={question.status} />,
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (question) => (
        <RowActions
          ariaLabel={`Tùy chọn của ${question.content}`}
          items={[
            {
              label: 'Sửa',
              icon: Pencil,
              permission: PERMISSION.QUESTION.UPDATE,
              onClick: () => handlers.onEdit(question),
            },
            {
              label: isCueCard ? 'Xem câu Part 3' : 'Xem từ vựng',
              icon: Eye,
              hidden: !hasPage,
              onClick: () => handlers.onView(question),
            },
            ...getLifecycleItems(question.status, PERMISSION.QUESTION, {
              onToggleStatus: () => handlers.onToggleStatus(question),
              onDelete: () => handlers.onDelete(question),
            }),
          ]}
        />
      ),
    },
  ]

  return columns.filter(
    (column): column is DataTableColumn<QuestionType> => column !== false,
  )
}
