'use client'

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  type Control,
  Controller,
  type FieldValues,
  type Path,
} from 'react-hook-form'

export interface FormSelectOption {
  label: string
  value: string | number
  disabled?: boolean
}

export interface FormSelectProps<
  TFieldValues extends FieldValues,
  TTransformedValues = TFieldValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>
  name: Path<TFieldValues>
  options: FormSelectOption[]
  label?: string
  placeholder?: string
  description?: string
  disabled?: boolean
  required?: boolean
  valueAsNumber?: boolean
  className?: string
  id?: string
}

export function FormSelect<
  TFieldValues extends FieldValues,
  TTransformedValues = TFieldValues,
>({
  control,
  name,
  options,
  label,
  placeholder,
  description,
  disabled,
  required,
  valueAsNumber,
  className,
  id: customId,
}: FormSelectProps<TFieldValues, TTransformedValues>) {
  const fieldId = customId || name

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={Boolean(fieldState.error)}>
          {label && (
            <FieldLabel htmlFor={fieldId}>
              {label}
              {required && <span className='text-destructive ml-0.5'>*</span>}
            </FieldLabel>
          )}

          <Select
            value={
              field.value !== undefined && field.value !== null
                ? String(field.value)
                : ''
            }
            onValueChange={(val) =>
              field.onChange(valueAsNumber ? Number(val) : val)
            }
            disabled={disabled}
          >
            <SelectTrigger
              id={fieldId}
              aria-invalid={Boolean(fieldState.error)}
              className={className}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem
                  key={String(option.value)}
                  value={String(option.value)}
                  disabled={option.disabled}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {description && !fieldState.error && (
            <FieldDescription>{description}</FieldDescription>
          )}
          {fieldState.error?.message && (
            <FieldError>{String(fieldState.error.message)}</FieldError>
          )}
        </Field>
      )}
    />
  )
}
