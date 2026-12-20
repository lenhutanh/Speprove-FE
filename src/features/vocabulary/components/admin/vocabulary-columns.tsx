'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import {
  VOCABULARY_STATUS_LABEL,
  VOCABULARY_TYPE_LABEL,
} from '../../vocabulary.constants'
import type { AdminVocabulary } from '../../vocabulary.type'

export const getVocabularyColumns = (
  firstIndex: number,
  getActions: (word: AdminVocabulary) => RowActionItem[],
  { showQuestionCount = false }: { showQuestionCount?: boolean } = {},
): DataTableColumn<AdminVocabulary>[] => {
  const columns: (DataTableColumn<AdminVocabulary> | false)[] = [
    {
      id: 'index',
      header: '#',
      headerClassName: 'w-12 text-center',
      cellClassName: 'text-muted-foreground text-center',
      cell: (_, index) => firstIndex + index + 1,
    },
    {
      id: 'word',
      header: 'Từ vựng',
      cellClassName: 'min-w-32 whitespace-normal break-words',
      cell: (word) => <span className='font-medium'>{word.text}</span>,
    },
    {
      id: 'ipaUs',
      header: 'IPA US',
      cellClassName: 'text-muted-foreground',
      cell: (word) => word.ipaUs ?? '—',
    },
    {
      id: 'ipaUk',
      header: 'IPA UK',
      cellClassName: 'text-muted-foreground',
      cell: (word) => word.ipaUk ?? '—',
    },
    {
      id: 'meaning',
      header: 'Nghĩa',
      cellClassName: 'min-w-56 whitespace-normal break-words',
      cell: (word) => word.meaning,
    },
    {
      id: 'type',
      header: 'Loại từ',
      cell: (word) => VOCABULARY_TYPE_LABEL[word.type],
    },
    {
      id: 'cefr',
      header: 'CEFR',
      cell: (word) =>
        word.cefr ? (
          <Badge variant='secondary'>{word.cefr}</Badge>
        ) : (
          <span className='text-muted-foreground text-xs'>Chưa gán</span>
        ),
    },
    showQuestionCount && {
      id: 'questions',
      header: 'Số câu hỏi',
      cell: (word) => word.questionIds.length,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (word) => (
        <StatusBadge
          status={word.status}
          label={VOCABULARY_STATUS_LABEL[word.status]}
        />
      ),
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      headerClassName: 'w-12',
      cell: (word) => <RowActions items={getActions(word)} />,
    },
  ]

  return columns.filter(
    (column): column is DataTableColumn<AdminVocabulary> => column !== false,
  )
}
