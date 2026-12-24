import { Credit } from '@/components/shared/credit'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { HTTP_STATUS } from '@/constants'
import {
  PAYMENT_STATUS,
  RECHECK_RESULT,
} from '@/features/billing/payment.constants'
import type { PaymentRecheck } from '@/features/billing/payment.type'
import { isApiError } from '@/lib/api-error'
import { formatVnd } from '@/utils'
import type { ComponentProps, ReactNode } from 'react'

const PROVIDER_ERRORS: readonly number[] = [
  HTTP_STATUS.BAD_GATEWAY,
  HTTP_STATUS.GATEWAY_TIMEOUT,
]

interface Note {
  variant: ComponentProps<typeof Alert>['variant']
  text: ReactNode
}

const BEFORE_CHECK: Note = {
  variant: 'warning',
  text: 'Kiểm tra lại sẽ hỏi cổng thanh toán. Nếu tiền đã tới, credit được cộng ngay cho người học.',
}

const describeResult = ({
  payment,
  result,
  provider,
}: PaymentRecheck): Note => {
  if (result === RECHECK_RESULT.SETTLED) {
    return {
      variant: 'success',
      text: (
        <>
          Tiền đã tới. Đã cộng <Credit amount={payment.points} /> cho{' '}
          {payment.user?.fullName ?? 'người học'}.
        </>
      ),
    }
  }
  if (result === RECHECK_RESULT.CLOSED) {
    return {
      variant: 'warning',
      text: 'Đơn này đã hủy hoặc hết hạn. Trạng thái vừa được cập nhật.',
    }
  }
  if (payment.status === PAYMENT_STATUS.SUCCESS) {
    return { variant: 'success', text: 'Đơn này đã được cộng credit từ trước.' }
  }
  if (
    provider &&
    provider.amountPaid > 0 &&
    provider.amountPaid < payment.amount
  ) {
    return {
      variant: 'warning',
      text: `Người học chuyển thiếu: mới nhận ${formatVnd(provider.amountPaid)} trên ${formatVnd(payment.amount)}.`,
    }
  }
  return {
    variant: 'warning',
    text: 'Cổng thanh toán chưa nhận được tiền cho đơn này.',
  }
}

const describeError = (error: unknown): Note => ({
  variant: 'error',
  text:
    isApiError(error) && PROVIDER_ERRORS.includes(error.status)
      ? 'Chưa kết nối được cổng thanh toán. Lát nữa bạn thử lại nhé.'
      : 'Chưa kiểm tra được đơn này. Bạn thử lại nhé.',
})

interface PaymentRecheckNoteProps {
  checked?: PaymentRecheck
  error: unknown
}

/** What the check does, then what it found. */
export function PaymentRecheckNote({
  checked,
  error,
}: PaymentRecheckNoteProps) {
  const describe = () => {
    if (error) return describeError(error)
    return checked ? describeResult(checked) : BEFORE_CHECK
  }
  const { variant, text } = describe()

  return (
    <Alert variant={variant}>
      <AlertDescription className='block'>{text}</AlertDescription>
    </Alert>
  )
}
