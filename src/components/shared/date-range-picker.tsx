'use client'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useIsMobile } from '@/hooks/use-mobile'
import { formatDate, formatDateRange } from '@/utils'
import { cn } from 'cn'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { vi } from 'react-day-picker/locale'

const formatMonth = (month: Date) => `Tháng ${format(month, 'M/yyyy')}`

const describeRange = ({ from, to }: Partial<DateRange>) => {
  if (from && to) return formatDateRange(from, to)
  if (from) return `Từ ${formatDate(from)}`
  return to ? `Đến ${formatDate(to)}` : null
}

interface DateRangePickerProps {
  value: Partial<DateRange>
  onChange: (range: Partial<DateRange>) => void
  isInvalid?: boolean
  className?: string
}

export function DateRangePicker({
  value,
  onChange,
  isInvalid,
  className,
}: DateRangePickerProps) {
  const isMobile = useIsMobile()
  const [draft, setDraft] = useState<Partial<DateRange>>(value)
  const label = describeRange(value)
  const today = new Date()

  const change = (range: Partial<DateRange>) => {
    setDraft(range)
    onChange(range)
  }

  return (
    <Popover onOpenChange={(open) => open && setDraft(value)}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          aria-invalid={isInvalid}
          className={cn(
            'justify-start font-normal',
            !label && 'text-muted-foreground',
            className,
          )}
        >
          <CalendarIcon />
          {label ?? 'Từ ngày – đến ngày'}
        </Button>
      </PopoverTrigger>
      <PopoverContent align='start' className='w-auto p-0'>
        <Calendar
          mode='range'
          locale={vi}
          formatters={{ formatCaption: formatMonth }}
          numberOfMonths={isMobile ? 1 : 2}
          defaultMonth={value.from ?? today}
          endMonth={today}
          showOutsideDays={false}
          disabled={{ after: today }}
          resetOnSelect
          selected={{ from: draft.from, to: draft.to }}
          onSelect={(range) => change(range ?? {})}
        />
        {label && (
          <div className='border-t p-2'>
            <Button
              variant='ghost'
              size='sm'
              className='w-full'
              onClick={() => change({})}
            >
              Xóa ngày
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
