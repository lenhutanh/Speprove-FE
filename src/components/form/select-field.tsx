'use client'

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { Control, FieldPath, FieldValues } from 'react-hook-form'

export interface SelectOption {
  label: string
  value: string | number
  disabled?: boolean
}

interface SelectFieldProps<T extends FieldValues> {
  control: Control<T>
  name: FieldPath<T>
  label?: string
  placeholder?: string
  description?: string
  options: SelectOption[]
  className?: string
  formItemClassName?: string
  labelClassName?: string
  required?: boolean
  disabled?: boolean
}

export default function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder = 'Chọn...',
  description,
  options,
  className,
  formItemClassName,
  labelClassName,
  required,
  disabled,
}: SelectFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem
          className={cn(
            { 'cursor-not-allowed opacity-50': disabled },
            formItemClassName,
          )}
        >
          {label && (
            <FormLabel className={cn('ml-1 gap-1.5', labelClassName)}>
              {label}
              {required && <span className='text-destructive'>*</span>}
            </FormLabel>
          )}

          <FormControl>
            <Select
              value={field.value?.toString() ?? ''}
              onValueChange={(val) => {
                const isNumber = typeof options[0]?.value === 'number'
                field.onChange(isNumber ? parseInt(val, 10) : val)
              }}
              disabled={disabled}
            >
              <SelectTrigger className={cn('w-full', className)}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                {options.map((opt) => (
                  <SelectItem
                    key={opt.value.toString()}
                    value={opt.value.toString()}
                    disabled={opt.disabled}
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormControl>

          {description && (
            <FormDescription className='text-muted-foreground text-xs'>
              {description}
            </FormDescription>
          )}

          <FormMessage className='text-xs text-rose-500' />
        </FormItem>
      )}
    />
  )
}
