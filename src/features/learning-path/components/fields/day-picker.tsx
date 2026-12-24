'use client'

import { CHOSEN_TILE_CLASS, TILE_CLASS } from '@/components/shared/tile'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import {
  STUDY_DAYS_MIN,
  WEEKDAYS,
} from '@/features/learning-path/learning-path.constants'
import { cn } from 'cn'

interface DayPickerProps {
  value: number[]
  onChange: (days: number[]) => void
  /** Seven narrow tiles on one row */
  compact?: boolean
}

export default function DayPicker({
  value,
  onChange,
  compact = false,
}: DayPickerProps) {
  const choose = (days: string[]) => {
    if (days.length < STUDY_DAYS_MIN) return
    onChange(days.map(Number).sort((a, b) => a - b))
  }

  return (
    <ToggleGroup
      type='multiple'
      spacing={2}
      aria-label='Ngày học'
      value={value.map(String)}
      onValueChange={choose}
      className={cn(
        'grid w-full gap-2',
        compact ? 'grid-cols-7' : 'grid-cols-2 sm:grid-cols-4',
      )}
    >
      {WEEKDAYS.map((day) => (
        <ToggleGroupItem
          key={day.value}
          value={String(day.value)}
          aria-label={day.label}
          className={cn(
            TILE_CLASS,
            CHOSEN_TILE_CLASS,
            'w-full text-base font-semibold',
            compact ? 'h-12 px-0' : 'h-15',
          )}
        >
          {compact ? day.shortLabel : day.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
