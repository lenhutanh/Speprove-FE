'use client'

import { FilterBar } from '@/components/shared/filter-bar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAccentLabel } from '@/features/voice/hooks/use-accent-label'
import {
  ALL_FILTER,
  useVoiceFilters,
} from '@/features/voice/hooks/use-voice-filters'
import { VOICE_GENDER } from '@/features/voice/voice.constants'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'

type VoiceFilterBarProps = {
  filters: ReturnType<typeof useVoiceFilters>
  actions?: ReactNode
}

export function VoiceFilterBar({ filters, actions }: VoiceFilterBarProps) {
  const t = useTranslations('voice')
  const getAccentLabel = useAccentLabel()
  const { query, accents, setFilter } = filters

  return (
    <FilterBar
      searchPlaceholder='Tìm theo tên hoặc mã giọng...'
      actions={actions}
    >
      <Select
        value={query.locale ?? ALL_FILTER}
        onValueChange={(value) => setFilter('locale', value)}
      >
        <SelectTrigger className='w-44' aria-label='Giọng vùng'>
          <SelectValue placeholder='Giọng vùng' />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_FILTER}>Tất cả giọng vùng</SelectItem>
          {accents.map((accent) => (
            <SelectItem key={accent} value={accent}>
              {getAccentLabel(accent)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={query.gender ?? ALL_FILTER}
        onValueChange={(value) => setFilter('gender', value)}
      >
        <SelectTrigger className='w-40' aria-label='Giới tính'>
          <SelectValue placeholder='Giới tính' />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_FILTER}>Tất cả giới tính</SelectItem>
          {Object.values(VOICE_GENDER).map((gender) => (
            <SelectItem key={gender} value={gender}>
              {t(`gender.${gender}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FilterBar>
  )
}
