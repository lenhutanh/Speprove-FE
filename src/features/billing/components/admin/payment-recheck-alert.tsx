import { Alert, AlertTitle } from '@/components/ui/alert'
import { HTTP_STATUS } from '@/constants'
import {
  PAYMENT_STATUS,
  RECHECK_RESULT,
} from '@/features/billing/payment.constants'
import type { PaymentRecheck } from '@/features/billing/payment.type'
import { isApiError } from '@/lib/api-error'
import { formatNumber, formatVnd } from '@/utils'
import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react'

const PROVIDER_ERRORS: readonly number[] = [
  HTTP_STATUS.BAD_GATEWAY,
  HTTP_STATUS.GATEWAY_TIMEOUT,
]

const TONE = {
  success: {
    icon: CircleCheck,
    className:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  },
  warning: {
    icon: TriangleAlert,
    className:
      'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  },
  info: {
    icon: Info,
    className: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400',
  },
  error: {
    icon: CircleX,
    className: 'border-destructive/30 bg-destructive/10 text-destructive',
  },
} as const

interface Message {
  tone: keyof typeof TONE
  text: string
}

const describeResult = ({
  payment,
  result,
  provider,
}: PaymentRecheck): Message => {
  if (result === RECHECK_RESULT.SETTLED) {
    return {
      tone: 'success',
      text: `Đã cộng ${formatNumber(payment.points)} credit cho tài khoản`,
    }
  }
  if (result === RECHECK_RESULT.CLOSED) {
    return {
      tone: 'info',
      text: 'Giao dịch đã hủy hoặc hết hạn, đã cập nhật trạng thái',
    }
  }
  if (payment.status === PAYMENT_STATUS.SUCCESS) {
    return { tone: 'success', text: 'Giao dịch đã được cộng credit trước đó' }
  }
  if (
    provider &&
    provider.amountPaid > 0 &&
    provider.amountPaid < payment.amount
  ) {
    return {
      tone: 'warning',
      text: `Chuyển thiếu: đã nhận ${formatVnd(provider.amountPaid)} / ${formatVnd(payment.amount)}`,
    }
  }
  return {
    tone: 'warning',
    text: 'Cổng thanh toán chưa ghi nhận tiền cho giao dịch này',
  }
}

const describeError = (error: unknown): Message => ({
  tone: 'error',
  text:
    isApiError(error) && PROVIDER_ERRORS.includes(error.status)
      ? 'Không kết nối được cổng thanh toán, thử lại sau'
      : 'Không thể kiểm tra giao dịch, thử lại sau',
})

interface PaymentRecheckAlertProps {
  checked?: PaymentRecheck
  error: unknown
}

export function PaymentRecheckAlert({
  checked,
  error,
}: PaymentRecheckAlertProps) {
  if (!checked && !error) return null
  const { tone, text } = checked
    ? describeResult(checked)
    : describeError(error)
  const { icon: Icon, className } = TONE[tone]

  return (
    <Alert className={className}>
      <Icon />
      <AlertTitle className='line-clamp-none'>{text}</AlertTitle>
    </Alert>
  )
}
