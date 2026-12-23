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
import { PERMISSION } from '@/constants/permission'
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS,
} from '@/features/billing/payment.constants'
import { useRecheckPaymentMutation } from '@/features/billing/payment.query'
import type { AdminPayment } from '@/features/billing/payment.type'
import { formatDateTime, formatNumber, formatVnd } from '@/utils'
import { Loader2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { PaymentRecheckAlert } from './payment-recheck-alert'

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
              <InfoRow label='Số tiền' value={formatVnd(payment.amount)} />
              <InfoRow label='Credit' value={formatNumber(payment.points)} />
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

            <PaymentRecheckAlert checked={checked} error={mutation.error} />

            {payment.status !== PAYMENT_STATUS.SUCCESS && (
              <HasPermission permission={PERMISSION.PAYMENT.UPDATE}>
                <DialogFooter>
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
                </DialogFooter>
              </HasPermission>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
