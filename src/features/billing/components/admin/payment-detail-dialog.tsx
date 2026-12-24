'use client'

import { Credit } from '@/components/shared/credit'
import { FormDialog } from '@/components/shared/form-dialog'
import { HasPermission } from '@/components/shared/has-permission'
import { InfoRow } from '@/components/shared/info-row'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS,
} from '@/features/billing/payment.constants'
import { useRecheckPaymentMutation } from '@/features/billing/payment.query'
import type { AdminPayment } from '@/features/billing/payment.type'
import { nameOrder } from '@/features/billing/payment.util'
import { formatDateTime, formatVnd } from '@/utils'
import { cn } from 'cn'
import { RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { PaymentRecheckNote } from './payment-recheck-note'

const copy = async (value: string) => {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(`Đã sao chép ${value}`)
  } catch {
    toast.error(
      'Trình duyệt không cho sao chép. Bạn chọn chữ rồi chép tay nhé.',
    )
  }
}

interface PaymentDetailDialogProps {
  payment: AdminPayment | null
  onClose: () => void
}

export function PaymentDetailDialog({
  payment,
  onClose,
}: PaymentDetailDialogProps) {
  return (
    <FormDialog
      open={Boolean(payment)}
      onOpenChange={onClose}
      title={payment ? `Đơn ${nameOrder(payment)}` : ''}
    >
      {payment && <PaymentDetail payment={payment} onClose={onClose} />}
    </FormDialog>
  )
}

interface PaymentDetailProps {
  payment: AdminPayment
  onClose: () => void
}

function PaymentDetail({ payment: opened, onClose }: PaymentDetailProps) {
  const mutation = useRecheckPaymentMutation()
  const checked = mutation.data?.data
  const payment = checked?.payment ?? opened
  const isPaid = payment.status === PAYMENT_STATUS.SUCCESS
  const bankReferences = payment.bankReferences.join(', ')

  return (
    <>
      <div className='border-y'>
        <InfoRow
          label='Tài khoản'
          value={payment.user?.fullName ?? 'Không còn tài khoản'}
        />
        {payment.user && <InfoRow label='Email' value={payment.user.email} />}
        <InfoRow label='Số tiền' value={formatVnd(payment.amount)} />
        <InfoRow label='Credit' value={<Credit amount={payment.points} />} />
        <InfoRow
          label='Trạng thái'
          value={<StatusBadge status={payment.status} />}
        />
        <InfoRow
          label='Phương thức'
          value={PAYMENT_METHOD_LABEL[payment.method] ?? payment.method}
        />
        <InfoRow label='Tạo lúc' value={formatDateTime(payment.createdAt)} />
        <InfoRow
          label='Hết hạn lúc'
          value={formatDateTime(payment.expiresAt)}
        />
        <InfoRow
          label='Ghi nhận lúc'
          value={formatDateTime(payment.paidAt) || 'Chưa ghi nhận'}
        />
        <InfoRow
          label='Nội dung chuyển khoản'
          value={payment.description}
          onCopy={() => copy(payment.description)}
        />
        <InfoRow
          label='Mã ngân hàng'
          value={bankReferences || 'Chưa có'}
          onCopy={bankReferences ? () => copy(bankReferences) : undefined}
        />
        <InfoRow
          label='Mã cổng thanh toán'
          value={payment.externalId}
          onCopy={() => copy(payment.externalId)}
          valueClassName='break-all'
        />
      </div>

      {opened.status !== PAYMENT_STATUS.SUCCESS && (
        <HasPermission permission={PERMISSION.PAYMENT.UPDATE}>
          <PaymentRecheckNote checked={checked} error={mutation.error} />
          {isPaid ? (
            <Button size='touch' className='w-full' onClick={onClose}>
              Xong
            </Button>
          ) : (
            <Button
              size='touch'
              className='w-full'
              disabled={mutation.isPending}
              onClick={() => mutation.mutate(payment.id)}
            >
              <RefreshCw className={cn(mutation.isPending && 'animate-spin')} />
              Kiểm tra lại
            </Button>
          )}
        </HasPermission>
      )}
    </>
  )
}
