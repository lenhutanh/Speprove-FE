'use client'

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import type * as React from 'react'
import {
  type Control,
  Controller,
  type FieldValues,
  type Path,
} from 'react-hook-form'

export interface FormInputProps<
  TFieldValues extends FieldValues,
  TTransformedValues = TFieldValues,
> extends Omit<React.ComponentProps<typeof Input>, 'name'> {
  control: Control<TFieldValues, unknown, TTransformedValues>
  name: Path<TFieldValues>
  label?: string
  description?: string
  prefixIcon?: React.ReactNode
  suffixIcon?: React.ReactNode
}

export function FormInput<
  TFieldValues extends FieldValues,
  TTransformedValues = TFieldValues,
>({
  control,
  name,
  label,
  description,
  prefixIcon,
  suffixIcon,
  id: customId,
  onChange: customOnChange,
  ...props
}: FormInputProps<TFieldValues, TTransformedValues>) {
  const fieldId = customId || name
  const hasAddon = Boolean(prefixIcon || suffixIcon)

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
          if (props.type === 'number') {
            field.onChange(e.target.value === '' ? '' : e.target.valueAsNumber)
          } else {
            field.onChange(e)
          }
          customOnChange?.(e)
        }

        const inputProps = {
          id: fieldId,
          'aria-invalid': Boolean(fieldState.error),
          name: field.name,
          ref: field.ref,
          onBlur: field.onBlur,
          value: field.value ?? '',
          onChange: handleChange,
          ...props,
        }

        return (
          <Field data-invalid={Boolean(fieldState.error)}>
            {label && (
              <FieldLabel htmlFor={fieldId}>
                {label}
                {props.required && (
                  <span className='text-destructive ml-0.5'>*</span>
                )}
              </FieldLabel>
            )}

            {hasAddon ? (
              <InputGroup data-disabled={Boolean(props.disabled)}>
                {prefixIcon && (
                  <InputGroupAddon align='inline-start'>
                    {prefixIcon}
                  </InputGroupAddon>
                )}
                <InputGroupInput {...inputProps} />
                {suffixIcon && (
                  <InputGroupAddon align='inline-end'>
                    {suffixIcon}
                  </InputGroupAddon>
                )}
              </InputGroup>
            ) : (
              <Input {...inputProps} />
            )}

            {description && !fieldState.error && (
              <FieldDescription>{description}</FieldDescription>
            )}
            {fieldState.error?.message && (
              <FieldError>{String(fieldState.error.message)}</FieldError>
            )}
          </Field>
        )
      }}
    />
  )
}
