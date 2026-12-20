'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { useVocabularyFilters } from '../../hooks/use-vocabulary-filters'
import {
  VOCABULARY_CEFR,
  VOCABULARY_STATUS,
  VOCABULARY_STATUS_LABEL,
  VOCABULARY_TYPE,
  VOCABULARY_TYPE_LABEL,
} from '../../vocabulary.constants'

export function VocabularyFilters({
  filters,
}: {
  filters: ReturnType<typeof useVocabularyFilters>
}) {
  const selects = [
    {
      key: 'type' as const,
      label: 'Loại từ',
      all: 'Tất cả loại từ',
      options: Object.values(VOCABULARY_TYPE).map((value) => ({
        value,
        label: VOCABULARY_TYPE_LABEL[value],
      })),
    },
    {
      key: 'cefr' as const,
      label: 'CEFR',
      all: 'Tất cả CEFR',
      options: Object.values(VOCABULARY_CEFR).map((value) => ({
        value,
        label: value,
      })),
    },
    {
      key: 'status' as const,
      label: 'Trạng thái',
      all: 'Tất cả trạng thái',
      options: Object.values(VOCABULARY_STATUS).map((value) => ({
        value,
        label: VOCABULARY_STATUS_LABEL[value],
      })),
    },
  ]

  return selects.map((select) => (
    <Select
      key={select.key}
      value={filters.query[select.key] ?? 'ALL'}
      onValueChange={(value) => filters.setFilter(select.key, value)}
    >
      <SelectTrigger className='w-40' aria-label={select.label}>
        <SelectValue placeholder={select.label} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value='ALL'>{select.all}</SelectItem>
        {select.options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  ))
}
