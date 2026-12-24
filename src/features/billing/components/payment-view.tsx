'use client'

import { Container } from '@/components/layout'
import { PAYMENT_METHOD } from '@/features/billing/payment.constants'
import { useCreatePaymentMutation } from '@/features/billing/payment.query'
import { useQueryParams } from '@/hooks'
import { getSafeReturnPath } from '@/utils/safe-redirect.util'
import { toast } from 'sonner'
import { PackagePicker } from './package-picker'
import { PaymentProgress } from './payment-progress'

/** The payment is in the address, so it is still there after a visit to the app of the bank. */
export function PaymentView() {
  const { paramsObj, setQueryParams } = useQueryParams<{
    payment?: string
    returnUrl?: string
  }>()
  const createPayment = useCreatePaymentMutation()

  const openPayment = (payment: string | undefined) =>
    setQueryParams({ payment }, { replace: true })
  const pay = (packageId: string) =>
    createPayment.mutate(
      { packageId, method: PAYMENT_METHOD.BANK_TRANSFER },
      {
        onSuccess: ({ data }) => openPayment(data.id),
        onError: (error) => toast.error(error.message),
      },
    )

  return (
    <Container className='flex flex-1 flex-col py-6' contentClassName='flex-1'>
      {paramsObj.payment ? (
        <PaymentProgress
          key={paramsObj.payment}
          paymentId={paramsObj.payment}
          returnPath={getSafeReturnPath(paramsObj.returnUrl, '')}
          isCreating={createPayment.isPending}
          onPayAgain={pay}
          onPickPackage={() => openPayment(undefined)}
        />
      ) : (
        <PackagePicker isCreating={createPayment.isPending} onPay={pay} />
      )}
    </Container>
  )
}
