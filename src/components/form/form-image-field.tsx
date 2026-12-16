'use client'

import {
  ImageUpload,
  type ImageUploadProps,
} from '@/components/shared/image-upload'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { cn } from 'cn'
import { Control, Controller, FieldPath, FieldValues } from 'react-hook-form'

export interface FormImageFieldProps<T extends FieldValues> extends Omit<
  ImageUploadProps,
  'onChange'
> {
  control: Control<T>
  name: FieldPath<T>
  label?: string
  required?: boolean
  className?: string
}

export function FormImageField<T extends FieldValues>({
  control,
  name,
  label,
  required = false,
  className,
  ...props
}: FormImageFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          data-invalid={Boolean(fieldState.error)}
          className={cn('space-y-3', className)}
        >
          {label && (
            <FieldLabel className='ml-1 gap-1.5'>
              {label}
              {required && <span className='text-destructive'>*</span>}
            </FieldLabel>
          )}

          <ImageUpload {...props} onChange={field.onChange} />

          {fieldState.error?.message && (
            <FieldError>{String(fieldState.error.message)}</FieldError>
          )}
        </Field>
      )}
    />
  )
}
