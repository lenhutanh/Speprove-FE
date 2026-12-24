import { ErrorCodes } from '@/constants'
import { CREDIT_PACKAGE_STATUS } from '@/features/billing/credit-package.constants'
import {
  useDeleteCreditPackageMutation,
  useSetCreditPackageStatusMutation,
} from '@/features/billing/credit-package.query'
import type { AdminCreditPackage } from '@/features/billing/credit-package.type'
import { isLastActive } from '@/features/billing/credit-package.util'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { formatNumber, formatVnd } from '@/utils'

const LAST_ACTIVE_WARNING =
  'Đây là gói đang bán cuối cùng, nên người học sẽ không nạp được cho tới khi có gói khác được kích hoạt.'

export const useCreditPackageStatusAction = (
  packages: readonly AdminCreditPackage[],
) => {
  const mutation = useSetCreditPackageStatusMutation()

  return useConfirmAction<AdminCreditPackage>({
    describe: ({ id, status, amount, points }) => {
      const price = formatVnd(amount)
      return status === CREDIT_PACKAGE_STATUS.ACTIVE
        ? {
            title: `Tạm dừng gói ${price}?`,
            description: `Người học sẽ không thấy gói này trên trang nạp nữa. ${
              isLastActive(packages, id)
                ? LAST_ACTIVE_WARNING
                : 'Giao dịch đã tạo không bị ảnh hưởng.'
            }`,
            confirmLabel: 'Tạm dừng',
            cancelLabel: 'Để sau',
            success: `Đã tạm dừng gói ${price}`,
            failure: 'Chưa tạm dừng được gói. Bạn thử lại nhé.',
            variant: 'destructive',
          }
        : {
            title: `Kích hoạt gói ${price}?`,
            description: `Người học sẽ mua được gói này ngay: ${price} nhận ${formatNumber(points)} credit.`,
            confirmLabel: 'Kích hoạt',
            success: `Đã kích hoạt gói ${price}`,
            failure: 'Chưa kích hoạt được gói. Bạn thử lại nhé.',
          }
    },
    run: ({ id, status }) =>
      mutation.mutateAsync({
        id,
        body: {
          status:
            status === CREDIT_PACKAGE_STATUS.ACTIVE
              ? CREDIT_PACKAGE_STATUS.INACTIVE
              : CREDIT_PACKAGE_STATUS.ACTIVE,
        },
      }),
  })
}

export const useCreditPackageDeleteAction = () => {
  const mutation = useDeleteCreditPackageMutation()

  return useConfirmAction<AdminCreditPackage>({
    describe: ({ amount }) => ({
      title: 'Xóa bản nháp này?',
      description: `Gói ${formatVnd(amount)} sẽ mất hẳn, không lấy lại được.`,
      confirmLabel: 'Xóa gói',
      success: `Đã xóa gói ${formatVnd(amount)}`,
      failure: 'Chưa xóa được gói. Bạn thử lại nhé.',
      failureByCode: {
        [ErrorCodes.CONFLICT]:
          'Gói này không còn là bản nháp nên không xóa được. Bạn tạm dừng gói nhé.',
      },
      variant: 'destructive',
    }),
    run: ({ id }) => mutation.mutateAsync(id),
  })
}
