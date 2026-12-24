'use client'

import type { DataTableColumn } from '@/components/shared/data-table'
import { RowLink } from '@/components/shared/row-link'
import { StatusBadge, ToneBadge } from '@/components/shared/status-badge'
import route from '@/routes'
import {
  VOCABULARY_STATUS,
  VOCABULARY_TYPE_LABEL,
} from '../../vocabulary.constants'
import type { AdminVocabulary } from '../../vocabulary.type'

/** What every list of words shows: the word, how it sounds, what it means. */
export const getWordColumns = ({
  showPaused = false,
}: { showPaused?: boolean } = {}): DataTableColumn<AdminVocabulary>[] => [
  {
    id: 'word',
    header: 'Từ',
    cell: (word) => (
      <div className='space-y-0.5'>
        <div className='flex flex-wrap items-center gap-2'>
          <RowLink href={`${route.adminVocabularies}/${word.id}`}>
            {word.text}
          </RowLink>
          {showPaused && word.status === VOCABULARY_STATUS.INACTIVE && (
            <StatusBadge status={word.status} />
          )}
        </div>
        <p className='text-muted-foreground text-sm font-normal italic'>
          {VOCABULARY_TYPE_LABEL[word.type].toLowerCase()}
        </p>
      </div>
    ),
  },
  {
    id: 'ipa',
    header: 'Phiên âm',
    wideOnly: true,
    cellClassName: 'text-muted-foreground text-sm',
    cell: (word) => (
      <>
        {word.ipaUs && <p>Mỹ {word.ipaUs}</p>}
        {word.ipaUk && <p>Anh {word.ipaUk}</p>}
      </>
    ),
  },
  { id: 'meaning', header: 'Nghĩa', cell: (word) => word.meaning },
  {
    id: 'cefr',
    header: 'CEFR',
    wideOnly: true,
    cell: (word) =>
      word.cefr ? (
        <ToneBadge tone='quiet'>{word.cefr}</ToneBadge>
      ) : (
        <span className='text-muted-foreground text-sm'>Chưa xếp</span>
      ),
  },
]
