import { Credit } from '@/components/shared/credit'
import { ErrorState } from '@/components/shared/error-state'
import { ResultMessage } from '@/components/shared/result-message'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import envConfig from '@/config/env'
import { creditLogKeys } from '@/features/billing/credit-log.query'
import { useCreditPackageListQuery } from '@/features/billing/credit-package.query'
import { usePaymentStatus } from '@/features/billing/hooks/use-payment-status'
import type { PaymentResponse } from '@/features/billing/payment.type'
import { useStudyTime } from '@/features/learning-path/use-study-time'
import { Link } from '@/i18n/navigation'
import { accountKeys } from '@/queries'
import route from '@/routes'
import { useQueryClient } from '@tanstack/react-query'
import { Check, Clock } from 'lucide-react'
import { useEffect } from 'react'
import { TransferDetails } from './transfer-details'

interface PaymentProgressProps {
  paymentId: string
  /** The page that needed the credits, empty when there is none */
  returnPath: string
  isCreating: boolean
  onPayAgain: (packageId: string) => void
  onPickPackage: () => void
}

/** One payment from its code to the credits. */
export function PaymentProgress({
  paymentId,
  returnPath,
  isCreating,
  onPayAgain,
  onPickPackage,
}: PaymentProgressProps) {
  const queryClient = useQueryClient()
  const { payment, isError, timeLeft, isPaid, isOver } =
    usePaymentStatus(paymentId)
  const packages = useCreditPackageListQuery().data?.data

  useEffect(() => {
    if (!isPaid) return
    void queryClient.invalidateQueries({ queryKey: accountKeys.profile() })
    void queryClient.invalidateQueries({ queryKey: creditLogKeys.all })
  }, [isPaid, queryClient])

  if (isError) {
    return (
      <ErrorState
        title='Không tìm thấy lần nạp này'
        description='Bạn thử tạo mã mới nhé.'
        onRetry={onPickPackage}
      />
    )
  }
  if (!payment)
    return <Skeleton className='mx-auto h-96 max-w-215 rounded-xl' />
  if (isPaid) return <Paid payment={payment} returnPath={returnPath} />
  if (isOver) {
    const samePackage = packages?.find(
      ({ amount, points }) =>
        amount === payment.amount && points === payment.points,
    )
    return (
      <Late
        isCreating={isCreating}
        onPayAgain={() =>
          samePackage ? onPayAgain(samePackage.id) : onPickPackage()
        }
      />
    )
  }
  return (
    <TransferDetails
      payment={payment}
      timeLeft={timeLeft}
      onPickPackage={onPickPackage}
    />
  )
}

interface PaidProps {
  payment: PaymentResponse
  returnPath: string
}

function Paid({ payment, returnPath }: PaidProps) {
  const lasts = useStudyTime()(payment.points)

  return (
    <ResultMessage
      tone='success'
      icon={<Check />}
      title={
        <>
          <Credit amount={payment.points} /> đã vào tài khoản
        </>
      }
      description={lasts && `Đủ cho ${lasts}.`}
      actions={
        <Button asChild size='xl'>
          <Link href={returnPath || route.learningPath}>
            {returnPath ? 'Làm tiếp' : 'Học tiếp theo lộ trình'}
          </Link>
        </Button>
      }
    />
  )
}

interface LateProps {
  isCreating: boolean
  onPayAgain: () => void
}

function Late({ isCreating, onPayAgain }: LateProps) {
  const supportUrl = envConfig.NEXT_PUBLIC_SUPPORT_URL

  return (
    <ResultMessage
      tone='warning'
      icon={<Clock />}
      title='Mã này hết hạn rồi'
      description={`Bạn chưa chuyển thì tạo mã mới. Đã chuyển rồi thì đợi thêm ít phút, ngân hàng báo về là credit tự vào.${supportUrl ? ' Đợi lâu mà chưa thấy thì nhắn mình để kiểm tra.' : ''}`}
      actions={
        <>
          <Button size='xl' disabled={isCreating} onClick={onPayAgain}>
            Tạo mã mới
          </Button>
          {supportUrl && (
            <Button asChild variant='outline' size='xl'>
              <a href={supportUrl} target='_blank' rel='noreferrer'>
                Nhắn hỗ trợ
              </a>
            </Button>
          )}
        </>
      }
    />
  )
}
