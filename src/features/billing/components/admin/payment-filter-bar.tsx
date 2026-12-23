'use client'

import { FilterBar } from '@/components/shared/filter-bar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { usePaymentFilters } from '@/features/billing/hooks/use-payment-filters'
import { useState } from 'react'

const FIRST_COMPLETE_DAY = '2000-01-01'

interface DayInputProps {
  id: string
  label: string
  value: string
  min?: string
  max?: string
  isInvalid: boolean
  onCommit: (day: string) => void
}

function DayInput({
  id,
  label,
  value,
  min,
  max,
  isInvalid,
  onCommit,
}: DayInputProps) {
  const [draft, setDraft] = useState<{ base: string; text: string } | null>(
    null,
  )

  const handleChange = (text: string) => {
    setDraft({ base: value, text })
    if (!text || text >= FIRST_COMPLETE_DAY) onCommit(text)
  }

  return (
    <div className='flex items-center gap-2'>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type='date'
        className='w-38'
        value={draft?.base === value ? draft.text : value}
        min={min}
        max={max}
        aria-invalid={isInvalid}
        onChange={(event) => handleChange(event.target.value)}
      />
    </div>
  )
}

interface PaymentFilterBarProps {
  filters: ReturnType<typeof usePaymentFilters>
}

export function PaymentFilterBar({ filters }: PaymentFilterBarProps) {
  const { fromDay, toDay, isRangeInvalid, setFilter } = filters

  return (
    <div className='space-y-2'>
      <FilterBar searchPlaceholder='Mã đơn, nội dung chuyển khoản, email, tên...'>
        <DayInput
          id='payment-from'
          label='Từ ngày'
          value={fromDay}
          max={toDay || undefined}
          isInvalid={isRangeInvalid}
          onCommit={(day) => setFilter('from', day)}
        />
        <DayInput
          id='payment-to'
          label='Đến ngày'
          value={toDay}
          min={fromDay || undefined}
          isInvalid={isRangeInvalid}
          onCommit={(day) => setFilter('to', day)}
        />
      </FilterBar>
      {isRangeInvalid && (
        <p role='alert' className='text-destructive text-sm'>
          Từ ngày phải trước hoặc bằng Đến ngày
        </p>
      )}
    </div>
  )
}
