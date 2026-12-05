'use client'

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field'
import type { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Eye, EyeOff } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
import {
  type Control,
  Controller,
  type FieldValues,
  type Path,
} from 'react-hook-form'

export interface FormPasswordInputProps<
  TFieldValues extends FieldValues,
  TTransformedValues = TFieldValues,
> extends Omit<ComponentProps<typeof Input>, 'name' | 'type'> {
  control: Control<TFieldValues, unknown, TTransformedValues>
  name: Path<TFieldValues>
  label?: string
  description?: string
}

export function FormPasswordInput<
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
}: FormPasswordInputProps<TFieldValues, TTransformedValues>) {
  const [visible, setVisible] = useState(false)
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

          <InputGroup data-disabled={Boolean(props.disabled)}>
            <InputGroupInput
              id={fieldId}
              type={visible ? 'text' : 'password'}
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
            <InputGroupAddon align='inline-end'>
              <InputGroupButton
                size='icon-xs'
                onClick={() => setVisible((prev) => !prev)}
                aria-label={visible ? 'Hide password' : 'Show password'}
                disabled={props.disabled}
              >
                {visible ? <EyeOff /> : <Eye />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>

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
