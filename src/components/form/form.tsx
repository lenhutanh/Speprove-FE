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
  /** `touch` makes every field as tall as the large buttons, for learner pages */
  size?: 'default' | 'touch'
}

const TOUCH_CLASS = cn(
  '[&_[data-slot=field-label]]:text-[15px] [&_[data-slot=field-label]]:font-semibold',
  '[&_[data-slot=input]]:bg-card [&_[data-slot=input]]:h-12.5 [&_[data-slot=input]]:rounded-xl [&_[data-slot=input]]:px-3.5 [&_[data-slot=input]]:text-base',
  '[&_[data-slot=input-group]]:bg-card [&_[data-slot=input-group]]:h-12.5 [&_[data-slot=input-group]]:rounded-xl [&_[data-slot=input-group-control]]:text-base',
  '[&_[data-slot=textarea]]:bg-card [&_[data-slot=textarea]]:min-h-21 [&_[data-slot=textarea]]:rounded-xl [&_[data-slot=textarea]]:px-3.5 [&_[data-slot=textarea]]:py-3 [&_[data-slot=textarea]]:text-base',
)

export function Form<
  TInput extends FieldValues,
  TOutput extends FieldValues = TInput,
>({
  form,
  onSubmit,
  size = 'default',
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
        className={cn('space-y-4', size === 'touch' && TOUCH_CLASS, className)}
        noValidate
        {...props}
      >
        {children}
      </form>
    </FormProvider>
  )
}
