'use client'

import { DateRangePicker } from '@/components/shared/date-range-picker'
import { FilterBar } from '@/components/shared/filter-bar'
import type { usePaymentFilters } from '@/features/billing/hooks/use-payment-filters'

interface PaymentFilterBarProps {
  filters: ReturnType<typeof usePaymentFilters>
}

export function PaymentFilterBar({ filters }: PaymentFilterBarProps) {
  const { range, isRangeInvalid, setRange } = filters

  return (
    <div className='space-y-2'>
      <FilterBar searchPlaceholder='Mã đơn, email hoặc tên...'>
        <DateRangePicker
          value={range}
          onChange={setRange}
          isInvalid={isRangeInvalid}
          className='w-full sm:w-60'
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
