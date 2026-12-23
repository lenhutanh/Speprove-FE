import type { ConfirmDialogProps } from '@/components/shared/confirm-dialog'
import { CREDIT_PACKAGE_STATUS } from '@/features/billing/credit-package.constants'
import {
  useDeleteCreditPackageMutation,
  useSetCreditPackageStatusMutation,
} from '@/features/billing/credit-package.query'
import type { AdminCreditPackage } from '@/features/billing/credit-package.type'
import { isLastActive } from '@/features/billing/credit-package.util'
import { formatNumber, formatVnd } from '@/utils'
import { useState } from 'react'
import { toast } from 'sonner'

export const CREDIT_PACKAGE_ACTION = {
  ENABLE: 'ENABLE',
  DISABLE: 'DISABLE',
  DELETE: 'DELETE',
} as const

export type CreditPackageAction =
  (typeof CREDIT_PACKAGE_ACTION)[keyof typeof CREDIT_PACKAGE_ACTION]

type PendingAction = { action: CreditPackageAction; item: AdminCreditPackage }

const describePackage = (item: AdminCreditPackage) =>
  `${formatVnd(item.amount)}, ${formatNumber(item.points)} credit`

const NO_ACTIVE_WARNING =
  'Đây là gói đang bán cuối cùng: học viên sẽ không thể nạp credit cho đến khi có gói được kích hoạt.'

const ACTION_TEXTS: Record<
  CreditPackageAction,
  {
    title: string
    confirmLabel: string
    failure: string
    variant: ConfirmDialogProps['variant']
    description: (item: AdminCreditPackage, isLast: boolean) => string
  }
> = {
  [CREDIT_PACKAGE_ACTION.ENABLE]: {
    title: 'Kích hoạt gói credit',
    confirmLabel: 'Kích hoạt',
    failure: 'Không thể kích hoạt gói credit',
    variant: 'default',
    description: (item) =>
      `Học viên sẽ thấy và mua được gói ${describePackage(item)}.`,
  },
  [CREDIT_PACKAGE_ACTION.DISABLE]: {
    title: 'Tạm dừng gói credit',
    confirmLabel: 'Tạm dừng',
    failure: 'Không thể tạm dừng gói credit',
    variant: 'destructive',
    description: (item, isLast) =>
      [
        `Học viên sẽ không thấy gói ${describePackage(item)} nữa.`,
        isLast ? NO_ACTIVE_WARNING : '',
      ]
        .filter(Boolean)
        .join(' '),
  },
  [CREDIT_PACKAGE_ACTION.DELETE]: {
    title: 'Xóa bản nháp gói credit',
    confirmLabel: 'Xóa',
    failure: 'Không thể xóa gói credit',
    variant: 'destructive',
    description: (item) =>
      `Gói ${describePackage(item)} sẽ bị xóa vĩnh viễn và không thể khôi phục.`,
  },
}

export const useCreditPackageActions = (
  packages: readonly AdminCreditPackage[],
) => {
  const [pending, setPending] = useState<PendingAction | null>(null)
  const statusMutation = useSetCreditPackageStatusMutation()
  const deleteMutation = useDeleteCreditPackageMutation()

  const run = ({ action, item }: PendingAction) => {
    if (action === CREDIT_PACKAGE_ACTION.DELETE) {
      return deleteMutation.mutateAsync(item.id)
    }
    return statusMutation.mutateAsync({
      id: item.id,
      body: {
        status:
          action === CREDIT_PACKAGE_ACTION.ENABLE
            ? CREDIT_PACKAGE_STATUS.ACTIVE
            : CREDIT_PACKAGE_STATUS.INACTIVE,
      },
    })
  }

  const confirm = async () => {
    if (!pending) return
    try {
      const res = await run(pending)
      toast.success(res.message || ACTION_TEXTS[pending.action].title)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : ACTION_TEXTS[pending.action].failure,
      )
    }
    setPending(null)
  }

  const isLoading = statusMutation.isPending || deleteMutation.isPending
  const texts = pending ? ACTION_TEXTS[pending.action] : null

  const confirmProps: ConfirmDialogProps = {
    open: pending !== null,
    onOpenChange: (open) => {
      if (!open && !isLoading) setPending(null)
    },
    title: texts?.title,
    description: pending
      ? texts?.description(
          pending.item,
          isLastActive(packages, pending.item.id),
        )
      : undefined,
    confirmLabel: texts?.confirmLabel ?? '',
    variant: texts?.variant,
    isLoading,
    onConfirm: confirm,
  }

  return {
    request: (action: CreditPackageAction, item: AdminCreditPackage) =>
      setPending({ action, item }),
    confirmProps,
  }
}
