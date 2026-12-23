'use client'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { parseIsoDate, toIsoDate } from '@/features/account/account.util'
import { formatDate } from '@/utils'
import { cn } from 'cn'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { vi } from 'react-day-picker/locale'
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form'

const formatMonth = (month: Date) => `Tháng ${format(month, 'M/yyyy')}`

interface ExamDateFieldProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>
  name: Path<TFieldValues>
  label: string
  placeholder: string
  clearLabel: string
}

export default function ExamDateField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  clearLabel,
}: ExamDateFieldProps<TFieldValues>) {
  const [open, setOpen] = useState(false)
  const now = new Date()
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  )

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selectedDate = parseIsoDate(field.value)
        return (
          <Field data-invalid={Boolean(fieldState.error)}>
            <FieldLabel htmlFor={name}>{label}</FieldLabel>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  id={name}
                  type='button'
                  variant='outline'
                  aria-invalid={Boolean(fieldState.error)}
                  className={cn(
                    'w-full justify-start font-normal',
                    !selectedDate && 'text-muted-foreground',
                  )}
                >
                  <CalendarIcon />
                  {selectedDate ? formatDate(selectedDate) : placeholder}
                </Button>
              </PopoverTrigger>
              <PopoverContent align='start' className='w-auto p-0'>
                <Calendar
                  mode='single'
                  locale={vi}
                  formatters={{ formatCaption: formatMonth }}
                  defaultMonth={selectedDate ?? startOfToday}
                  disabled={{ before: startOfToday }}
                  selected={selectedDate}
                  onSelect={(date) => {
                    field.onChange(date ? toIsoDate(date) : null)
                    setOpen(false)
                  }}
                />
                {selectedDate && (
                  <div className='border-t p-2'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      className='w-full'
                      onClick={() => {
                        field.onChange(null)
                        setOpen(false)
                      }}
                    >
                      {clearLabel}
                    </Button>
                  </div>
                )}
              </PopoverContent>
            </Popover>
            {fieldState.error?.message && (
              <FieldError>{fieldState.error.message}</FieldError>
            )}
          </Field>
        )
      }}
    />
  )
}
