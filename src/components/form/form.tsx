'use client'

import { isApiError } from '@/lib/api-error'
import { logger } from '@/lib/logger'
import { cn } from 'cn'
import type * as React from 'react'
import {
  type FieldValues,
  FormProvider,
  type Path,
  type UseFormReturn,
} from 'react-hook-form'
import { toast } from 'sonner'

interface FormProps<
  TInput extends FieldValues,
  TOutput extends FieldValues = TInput,
> extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> {
  form: UseFormReturn<TInput, unknown, TOutput>
  onSubmit: (values: TOutput) => void | Promise<unknown>
  children: React.ReactNode
}

export function Form<
  TInput extends FieldValues,
  TOutput extends FieldValues = TInput,
>({
  form,
  onSubmit,
  className,
  children,
  ...props
}: FormProps<TInput, TOutput>) {
  const handleFormSubmit = async (values: TOutput) => {
    try {
      await onSubmit(values)
    } catch (error) {
      if (isApiError(error)) {
        const fieldErrors = error.errors
        const registeredFields = new Set(Object.keys(form.getValues()))
        let hasMatchedFieldError = false
        if (fieldErrors && Object.keys(fieldErrors).length > 0) {
          for (const [key, message] of Object.entries(fieldErrors)) {
            if (registeredFields.has(key)) {
              form.setError(key as Path<TInput>, { type: 'server', message })
              hasMatchedFieldError = true
            }
          }
        }
        if (!hasMatchedFieldError) {
          toast.error(error.message)
        }
        return
      }
      logger.error('Form submit error:', error)
    }
  }

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(handleFormSubmit)}
        className={cn('space-y-4', className)}
        noValidate
        {...props}
      >
        {children}
      </form>
    </FormProvider>
  )
}
