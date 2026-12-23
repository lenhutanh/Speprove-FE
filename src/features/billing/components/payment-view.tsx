'use client'

import { Container } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { HEADER_HEIGHT } from '@/constants'
import { PackageCard } from '@/features/billing/components/package-card'
import { PaymentMethodSelector } from '@/features/billing/components/payment-method'
import { QRModal } from '@/features/billing/components/qr-modal'
import { SuccessDialog } from '@/features/billing/components/success-dialog'
import { creditLogKeys } from '@/features/billing/credit-log.query'
import { useCreditPackageListQuery } from '@/features/billing/credit-package.query'
import { CreditPackage } from '@/features/billing/credit-package.type'
import { PAYMENT_METHOD } from '@/features/billing/payment.constants'
import { useCreatePaymentMutation } from '@/features/billing/payment.query'
import { PaymentResponse } from '@/features/billing/payment.type'
import { accountKeys } from '@/queries'
import route from '@/routes'
import { useAppLoadingStore } from '@/store'
import { formatNumber } from '@/utils'
import { getSafeReturnPath } from '@/utils/safe-redirect.util'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

export function PaymentView() {
  const t = useTranslations('payment')
  const tCommon = useTranslations('common')
  const queryClient = useQueryClient()
  const { data } = useCreditPackageListQuery()
  const createPaymentMutation = useCreatePaymentMutation()
  const { withLoading } = useAppLoadingStore()
  const packages = data?.data || []
  const searchParams = useSearchParams()
  const returnUrl = getSafeReturnPath(searchParams.get('returnUrl'), route.home)

  const [selectedPackage, setSelectedPackage] = useState<CreditPackage | null>(
    null,
  )
  const [selectedMethod, setSelectedMethod] = useState<string>(
    PAYMENT_METHOD.BANK_TRANSFER,
  )
  const [qrOpen, setQrOpen] = useState(false)
  const [payment, setPayment] = useState<PaymentResponse | null>(null)
  const [successOpen, setSuccessOpen] = useState(false)
  const [successData, setSuccessData] = useState({ points: 0 })

  const handleCreateQR = async () => {
    if (!selectedPackage) {
      toast.error(t('select_package_error'))
      return
    }

    try {
      const res = await withLoading(
        createPaymentMutation.mutateAsync({
          packageId: selectedPackage.id,
          method: selectedMethod,
        }),
      )

      if (res.success && res.data) {
        setPayment(res.data)
        setQrOpen(true)
      } else {
        toast.error(res.message ?? tCommon('generic_error'))
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : tCommon('generic_error')

      toast.error(message)
    }
  }

  const handleSuccess = (points: number) => {
    void queryClient.invalidateQueries({ queryKey: accountKeys.profile() })
    void queryClient.invalidateQueries({ queryKey: creditLogKeys.all })
    setQrOpen(false)
    setPayment(null)
    setSuccessData({ points })
    setSuccessOpen(true)
  }

  const handleFailed = () => {
    toast.error(t('payment_failed'))
  }

  const handleCloseQR = () => {
    setQrOpen(false)
    setPayment(null)
  }

  return (
    <Container
      size='medium'
      className='bg-background py-6'
      style={{ minHeight: `calc(100vh - ${HEADER_HEIGHT}px)` }}
    >
      <div className='mb-8'>
        <h1 className='text-foreground text-2xl font-bold'>{t('title')}</h1>
        <p className='text-muted-foreground mt-1 text-sm'>{t('subtitle')}</p>
      </div>

      <Card>
        <CardContent className='space-y-5'>
          <div>
            <p className='text-foreground mb-3 text-sm font-medium'>
              {t('select_package')}
            </p>
            <div className='grid grid-cols-2 gap-2'>
              {packages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  selected={selectedPackage?.id === pkg.id}
                  onSelect={setSelectedPackage}
                />
              ))}
            </div>
          </div>

          <Separator />

          <div>
            <p className='text-foreground mb-3 text-sm font-medium'>
              {t('payment_method')}
            </p>
            <PaymentMethodSelector
              selected={selectedMethod}
              onSelect={setSelectedMethod}
            />
          </div>

          <Separator />

          <div className='text-muted-foreground flex items-center justify-between text-sm'>
            <span>{t('total_payment')}</span>
            <span className='text-foreground text-base font-semibold'>
              {formatNumber(selectedPackage?.amount ?? 0)}
              &#8363;
            </span>
          </div>

          <Button
            size='lg'
            className='w-full'
            disabled={!selectedPackage || createPaymentMutation.isPending}
            onClick={handleCreateQR}
          >
            {createPaymentMutation.isPending
              ? t('creating_qr')
              : t('create_qr')}
          </Button>
        </CardContent>
      </Card>

      {payment && (
        <QRModal
          open={qrOpen}
          onClose={handleCloseQR}
          payment={payment}
          onSuccess={handleSuccess}
          onFailed={handleFailed}
        />
      )}

      {successOpen && (
        <SuccessDialog
          open={successOpen}
          onClose={() => setSuccessOpen(false)}
          points={successData.points}
          returnUrl={returnUrl}
        />
      )}
    </Container>
  )
}
