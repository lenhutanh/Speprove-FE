'use client'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { formatDate, parseIsoDate, toIsoDate } from '@/utils'
import { cn } from 'cn'
import { format, startOfToday } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { vi } from 'react-day-picker/locale'

const formatMonth = (month: Date) => `Tháng ${format(month, 'M/yyyy')}`

interface ExamDatePickerProps {
  id?: string
  value: string | null
  onChange: (value: string | null) => void
  className?: string
}

export default function ExamDatePicker({
  id,
  value,
  onChange,
  className,
}: ExamDatePickerProps) {
  const [open, setOpen] = useState(false)
  const selected = parseIsoDate(value)

  const choose = (date: Date | undefined) => {
    onChange(date ? toIsoDate(date) : null)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type='button'
          variant='outline'
          size='touch'
          className={cn(
            'justify-start px-3.5',
            !selected && 'text-muted-foreground font-normal',
            className,
          )}
        >
          <CalendarIcon />
          {selected ? formatDate(selected) : 'Chọn ngày thi'}
        </Button>
      </PopoverTrigger>
      <PopoverContent align='start' className='w-auto p-0'>
        <Calendar
          mode='single'
          locale={vi}
          formatters={{ formatCaption: formatMonth }}
          defaultMonth={selected}
          disabled={{ before: startOfToday() }}
          selected={selected}
          onSelect={choose}
        />
        {selected && (
          <div className='border-t p-2'>
            <Button
              type='button'
              variant='ghost'
              className='w-full'
              onClick={() => choose(undefined)}
            >
              Bỏ ngày thi
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
