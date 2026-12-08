import { PaymentView } from '@/features/billing/components/payment-view'
import { Suspense } from 'react'

export default function PaymentPage() {
  return (
    <Suspense>
      <PaymentView />
    </Suspense>
  )
}
