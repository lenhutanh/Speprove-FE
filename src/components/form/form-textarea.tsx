'use client'

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import type * as React from 'react'
import {
  type Control,
  Controller,
  type FieldValues,
  type Path,
} from 'react-hook-form'

export interface FormTextareaProps<
  TFieldValues extends FieldValues,
  TTransformedValues = TFieldValues,
> extends Omit<React.ComponentProps<typeof Textarea>, 'name'> {
  control: Control<TFieldValues, unknown, TTransformedValues>
  name: Path<TFieldValues>
  label?: string
  description?: string
}

export function FormTextarea<
  TFieldValues extends FieldValues,
  TTransformedValues = TFieldValues,
>({
  control,
  name,
  label,
  description,
  id: customId,
  onChange: customOnChange,
  ...props
}: FormTextareaProps<TFieldValues, TTransformedValues>) {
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
              {props.required && (
                <span className='text-destructive ml-0.5'>*</span>
              )}
            </FieldLabel>
          )}

          <Textarea
            id={fieldId}
            aria-invalid={Boolean(fieldState.error)}
            name={field.name}
            ref={field.ref}
            onBlur={field.onBlur}
            value={field.value ?? ''}
            onChange={(e) => {
              field.onChange(e)
              customOnChange?.(e)
            }}
            {...props}
          />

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
