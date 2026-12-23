'use client'

import { HasPermission } from '@/components/shared/has-permission'
import { InfoRow } from '@/components/shared/info-row'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { HTTP_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS,
  RECHECK_RESULT,
} from '@/features/billing/payment.constants'
import { useRecheckPaymentMutation } from '@/features/billing/payment.query'
import type {
  AdminPayment,
  PaymentRecheck,
} from '@/features/billing/payment.type'
import { Link } from '@/i18n/navigation'
import { isApiError } from '@/lib/api-error'
import route from '@/routes'
import { formatDateTime } from '@/utils'
import { Loader2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

const PROVIDER_ERRORS: readonly number[] = [
  HTTP_STATUS.BAD_GATEWAY,
  HTTP_STATUS.GATEWAY_TIMEOUT,
]

const vnd = (amount: number) => `${amount.toLocaleString('vi-VN')}đ`

const describeResult = ({ payment, result, provider }: PaymentRecheck) => {
  if (result === RECHECK_RESULT.SETTLED) {
    return `Đã cộng ${payment.points.toLocaleString('vi-VN')} credit cho tài khoản`
  }
  if (result === RECHECK_RESULT.CLOSED) {
    return 'Giao dịch đã hủy hoặc hết hạn, đã cập nhật trạng thái'
  }
  if (payment.status === PAYMENT_STATUS.SUCCESS) {
    return 'Giao dịch đã được cộng credit trước đó'
  }
  if (
    provider &&
    provider.amountPaid > 0 &&
    provider.amountPaid < payment.amount
  ) {
    return `Chuyển thiếu: đã nhận ${vnd(provider.amountPaid)} / ${vnd(payment.amount)}`
  }
  return 'Cổng thanh toán chưa ghi nhận tiền cho giao dịch này'
}

const describeError = (error: unknown) =>
  isApiError(error) && PROVIDER_ERRORS.includes(error.status)
    ? 'Không kết nối được cổng thanh toán, thử lại sau'
    : 'Không thể kiểm tra giao dịch, thử lại sau'

const copy = async (label: string, value: string) => {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(`Đã sao chép ${label}`)
  } catch {
    toast.error('Không thể sao chép')
  }
}

interface PaymentDetailDialogProps {
  payment: AdminPayment | null
  onOpenChange: (open: boolean) => void
}

export function PaymentDetailDialog({
  payment: opened,
  onOpenChange,
}: PaymentDetailDialogProps) {
  const mutation = useRecheckPaymentMutation()
  const checked = mutation.data?.data
  const payment = checked?.payment ?? opened
  const bankReferences = payment?.bankReferences.join(', ')

  return (
    <Dialog open={Boolean(opened)} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Chi tiết giao dịch</DialogTitle>
          <DialogDescription>
            Credit chỉ được cộng khi cổng thanh toán xác nhận đã nhận đủ tiền.
          </DialogDescription>
        </DialogHeader>

        {payment && (
          <>
            <div>
              <InfoRow
                label='Mã đơn'
                value={payment.orderCode}
                onCopy={() => copy('mã đơn', String(payment.orderCode))}
              />
              <InfoRow
                label='Trạng thái'
                value={<StatusBadge status={payment.status} />}
              />
              <InfoRow label='Số tiền' value={vnd(payment.amount)} />
              <InfoRow
                label='Credit'
                value={payment.points.toLocaleString('vi-VN')}
              />
              <InfoRow
                label='Phương thức'
                value={PAYMENT_METHOD_LABEL[payment.method] ?? payment.method}
              />
              <InfoRow
                label='Ngày tạo'
                value={formatDateTime(payment.createdAt)}
              />
              <InfoRow
                label='Hết hạn lúc'
                value={formatDateTime(payment.expiresAt)}
              />
              <InfoRow
                label='Ghi nhận lúc'
                value={formatDateTime(payment.paidAt) || '-'}
              />
              <InfoRow
                label='Tài khoản'
                value={payment.user?.fullName ?? 'Không còn tài khoản'}
              />
              {payment.user && (
                <InfoRow label='Email' value={payment.user.email} />
              )}
              <InfoRow
                label='Nội dung chuyển khoản'
                value={payment.description}
              />
              <InfoRow
                label='Mã tham chiếu ngân hàng'
                value={bankReferences || '-'}
                onCopy={
                  bankReferences
                    ? () => copy('mã tham chiếu ngân hàng', bankReferences)
                    : undefined
                }
              />
              <InfoRow
                label='Mã cổng thanh toán'
                value={payment.externalId}
                onCopy={() => copy('mã cổng thanh toán', payment.externalId)}
                valueClassName='break-all'
              />
            </div>

            <div aria-live='polite' className='text-sm font-medium'>
              {checked && <p>{describeResult(checked)}</p>}
              {mutation.isError && (
                <p className='text-destructive'>
                  {describeError(mutation.error)}
                </p>
              )}
            </div>

            <DialogFooter>
              {payment.user && (
                <HasPermission permission={PERMISSION.ACCOUNT.VIEW}>
                  <Button variant='outline' asChild>
                    <Link href={`${route.adminAccounts}/${payment.user.id}`}>
                      Xem tài khoản
                    </Link>
                  </Button>
                </HasPermission>
              )}
              {payment.status !== PAYMENT_STATUS.SUCCESS && (
                <HasPermission permission={PERMISSION.PAYMENT.UPDATE}>
                  <Button
                    type='button'
                    disabled={mutation.isPending}
                    onClick={() => mutation.mutate(payment.id)}
                  >
                    {mutation.isPending ? (
                      <Loader2 className='size-4 animate-spin' />
                    ) : (
                      <RefreshCw className='size-4' />
                    )}
                    Kiểm tra lại
                  </Button>
                </HasPermission>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
