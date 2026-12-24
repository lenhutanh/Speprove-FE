'use client'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { type ApiError, isApiError } from '@/lib/api-error'
import { logger } from '@/lib/logger'
import { cn } from 'cn'
import { TriangleAlert } from 'lucide-react'
import * as React from 'react'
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
  /** `touch` makes every field as tall as the large buttons */
  size?: 'default' | 'touch'
  /** What to say above the fields when the request fails, in place of a toast */
  describeError?: (error: ApiError) => React.ReactNode
}

const TOUCH_CLASS = cn(
  '[&_[data-slot=field-label]]:text-[15px] [&_[data-slot=field-label]]:font-semibold',
  '[&_[data-slot=input]]:bg-card [&_[data-slot=input]]:h-12.5 [&_[data-slot=input]]:rounded-xl [&_[data-slot=input]]:px-3.5 [&_[data-slot=input]]:text-base',
  '[&_[data-slot=input-group]]:bg-card [&_[data-slot=input-group]]:h-12.5 [&_[data-slot=input-group]]:rounded-xl [&_[data-slot=input-group-control]]:text-base',
  '[&_[data-slot=select-trigger]]:bg-card [&_[data-slot=select-trigger]]:h-12.5 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:rounded-xl [&_[data-slot=select-trigger]]:px-3.5 [&_[data-slot=select-trigger]]:text-base',
  '[&_[data-slot=textarea]]:bg-card [&_[data-slot=textarea]]:min-h-21 [&_[data-slot=textarea]]:rounded-xl [&_[data-slot=textarea]]:px-3.5 [&_[data-slot=textarea]]:py-3 [&_[data-slot=textarea]]:text-base',
)

export function Form<
  TInput extends FieldValues,
  TOutput extends FieldValues = TInput,
>({
  form,
  onSubmit,
  size = 'default',
  describeError,
  className,
  children,
  ...props
}: FormProps<TInput, TOutput>) {
  const [problem, setProblem] = React.useState<React.ReactNode>()

  const handleFormSubmit = async (values: TOutput) => {
    setProblem(undefined)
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
        if (hasMatchedFieldError) return
        if (describeError) setProblem(describeError(error))
        else toast.error(error.message)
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
        {problem && (
          <Alert variant='error' className='rounded-xl text-[15px]'>
            <TriangleAlert />
            <AlertDescription className='block text-[15px]'>
              {problem}
            </AlertDescription>
          </Alert>
        )}
        {children}
      </form>
    </FormProvider>
  )
}
