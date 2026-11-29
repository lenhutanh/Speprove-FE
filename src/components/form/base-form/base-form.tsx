'use client'

import { Form } from '@/components/ui/form'
import { isApiError } from '@/lib/api-error'
import { logger } from '@/lib/logger'
import { cn } from '@/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { DefaultValues, Path, useForm, UseFormReturn } from 'react-hook-form'
import { toast } from 'sonner'

export type FormApiResponse = {
  success: boolean
  message?: string
  errors?: Record<string, string>
  [key: string]: any
}

type AsyncDefaultValues<T> = (payload?: unknown) => Promise<T>
type InitialValuesKey = string | number | boolean | null

type BaseFormProps<T extends Record<string, any>> = {
  schema: any
  defaultValues: DefaultValues<T> | AsyncDefaultValues<T>
  onSubmit: (
    values: T,
    form: UseFormReturn<T>,
  ) => Promise<FormApiResponse | void> | FormApiResponse | void
  children?: (methods: UseFormReturn<T>) => React.ReactNode
  className?: string
  initialValues?: T
  initialValuesKey?: InitialValuesKey
  mode?: 'onBlur' | 'onChange' | 'onSubmit' | 'onTouched' | 'all'
  onChange?: () => void
}

export default function BaseForm<T extends Record<string, any>>({
  schema,
  defaultValues,
  onSubmit,
  children,
  className,
  initialValues,
  initialValuesKey,
  mode = 'onSubmit',
  onChange,
}: Readonly<BaseFormProps<T>>) {
  const form = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues,
    mode,
  })
  const previousInitialValuesKeyRef = useRef<InitialValuesKey | undefined>(
    undefined,
  )
  const previousInitialValuesSnapshotRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (!initialValues) return

    if (initialValuesKey !== undefined) {
      if (previousInitialValuesKeyRef.current === initialValuesKey) return

      previousInitialValuesKeyRef.current = initialValuesKey
      form.reset(initialValues)
      return
    }

    const initialValuesSnapshot = JSON.stringify(initialValues)

    if (previousInitialValuesSnapshotRef.current === initialValuesSnapshot) {
      return
    }

    previousInitialValuesSnapshotRef.current = initialValuesSnapshot
    form.reset(initialValues)
  }, [form, initialValues, initialValuesKey])

  const applyFieldErrors = (errors?: Record<string, string>) => {
    if (!errors || Object.keys(errors).length === 0) return false
    Object.entries(errors).forEach(([key, message]) => {
      form.setError(key as Path<T>, { type: 'server', message })
    })
    return true
  }

  const handleFormSubmit = async (values: T) => {
    try {
      const res = await onSubmit(values, form)
      if (res && !res.success) {
        applyFieldErrors(res.errors)
      }
    } catch (error) {
      if (isApiError(error)) {
        if (!applyFieldErrors(error.errors)) {
          toast.error(error.message)
        }
        return
      }
      logger.error('Form submit error:', error)
    }
  }

  return (
    <Form {...form}>
      <form
        className={cn('bg-card relative', className)}
        onSubmit={form.handleSubmit(handleFormSubmit)}
        onChange={onChange}
      >
        {children?.(form)}
      </form>
    </Form>
  )
}
