import type { ConfirmDialogProps } from '@/components/shared/confirm-dialog'
import { useState } from 'react'
import { toast } from 'sonner'

interface ConfirmTexts {
  title: string
  description: string
  confirmLabel: string
  failure: string
  variant?: ConfirmDialogProps['variant']
}

interface UseConfirmActionOptions<T> {
  describe: (item: T) => ConfirmTexts
  run: (item: T) => Promise<{ message?: string } | void>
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
      const res = await run(pending)
      toast.success((res && res.message) || texts.title)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : texts.failure)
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
    variant: texts?.variant,
    isLoading,
    onConfirm: confirm,
  }

  return { request: (item: T) => setPending(item), confirmProps }
}
