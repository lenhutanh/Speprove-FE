import type { ConfirmDialogProps } from '@/components/shared/confirm-dialog'
import { describeFailure } from '@/utils/failure-text.util'
import { useState } from 'react'
import { toast } from 'sonner'

export interface ConfirmTexts {
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  /** What to say when it worked */
  success: string
  /** What to say when it did not work */
  failure: string
  /** The causes that have their own text, by error code */
  failureByCode?: Record<string, string>
  variant?: ConfirmDialogProps['variant']
}

interface UseConfirmActionOptions<T> {
  describe: (item: T) => ConfirmTexts
  run: (item: T) => Promise<unknown>
}

export const useConfirmAction = <T>({
  describe,
  run,
}: UseConfirmActionOptions<T>) => {
  const [pending, setPending] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const texts = pending === null ? null : describe(pending)

  const confirm = async () => {
    if (pending === null || !texts) return
    setIsLoading(true)
    try {
      await run(pending)
      toast.success(texts.success)
    } catch (error) {
      toast.error(describeFailure(error, texts.failure, texts.failureByCode))
    } finally {
      setIsLoading(false)
      setPending(null)
    }
  }

  const confirmProps: ConfirmDialogProps = {
    open: pending !== null,
    onOpenChange: (open) => {
      if (!open && !isLoading) setPending(null)
    },
    title: texts?.title,
    description: texts?.description,
    confirmLabel: texts?.confirmLabel ?? '',
    cancelLabel: texts?.cancelLabel,
    variant: texts?.variant,
    isLoading,
    onConfirm: confirm,
  }

  return { request: (item: T) => setPending(item), confirmProps }
}
