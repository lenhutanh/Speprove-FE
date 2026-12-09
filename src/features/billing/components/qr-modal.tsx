import { logo } from '@/assets'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { usePaymentStatus } from '@/features/billing/hooks/use-payment-status'
import {
  BANK_BIN_MAP,
  PAYMENT_STATUS,
} from '@/features/billing/payment.constants'
import { PaymentResponse } from '@/features/billing/payment.type'
import { cn } from 'cn'
import { Clock, Copy } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect } from 'react'
import { toast } from 'sonner'

interface QRModalProps {
  open: boolean
  onClose: () => void
  payment: PaymentResponse | null
  onSuccess: (points: number) => void
  onFailed: () => void
}

export function QRModal({
  open,
  onClose,
  payment,
  onSuccess,
  onFailed,
}: QRModalProps) {
  const t = useTranslations('payment')
  const { paymentDetail, display, isExpired } = usePaymentStatus(payment, open)

  useEffect(() => {
    if (!paymentDetail) return

    if (paymentDetail.status === PAYMENT_STATUS.SUCCESS) {
      onSuccess(paymentDetail.points)
    }

    if (
      paymentDetail.status === PAYMENT_STATUS.CANCELED ||
      paymentDetail.status === PAYMENT_STATUS.EXPIRED
    ) {
      onFailed()
      onClose()
    }
  }, [paymentDetail, onSuccess, onFailed, onClose])

  useEffect(() => {
    if (!payment) return

    if (isExpired) {
      onClose()
      toast.error(t('qr_expired_error'))
    }
  }, [isExpired, payment, onClose, t])

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(t('copied', { label }))
  }

  if (!payment) return null

  const bankName = BANK_BIN_MAP[payment.bin] ?? t('bank')

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className='w-full gap-0 overflow-hidden p-0 sm:max-w-md'>
        <DialogHeader className='border-b px-5 pt-5 pb-4'>
          <DialogTitle className='text-xl font-semibold'>
            {t('dialog_title')}
          </DialogTitle>
          <div className='mt-1 flex items-center justify-center text-sm sm:justify-start'>
            {payment.amount.toLocaleString('vi-VN')}đ
            <span className='text-muted-foreground/40 mx-1.5'>·</span>
            <span className='flex items-center gap-1.5 text-sm'>
              <Image src={logo} alt='Points' width={14} height={14} />
              <span className='font-medium'>{payment.points}</span>
            </span>
          </div>
        </DialogHeader>

        <div className='space-y-4 px-5 py-4'>
          {/* QR Code */}
          <div className='flex flex-col items-center gap-3'>
            <div className='rounded-2xl border bg-white p-3'>
              <QRCodeSVG value={payment.qrCode} size={180} level='H' />
            </div>

            {/* Countdown */}
            <Badge
              variant={isExpired ? 'destructive' : 'secondary'}
              className={cn(
                'gap-1.5 px-3 py-1',
                !isExpired &&
                  'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
              )}
            >
              <Clock />
              {isExpired ? t('expired') : t('expires_in', { display })}
            </Badge>
          </div>

          <Separator />

          {/* Bank info */}
          <div className='space-y-1'>
            <p className='text-muted-foreground mb-2 text-sm font-medium'>
              {t('transfer_info')}
            </p>
            <InfoRow label={t('bank')} value={bankName} />
            <InfoRow label={t('account_holder')} value={payment.accountName} />
            <InfoRow
              label={t('account_number')}
              value={payment.accountNumber}
              onCopy={() =>
                copyToClipboard(
                  payment.accountNumber,
                  t('account_number').toLowerCase(),
                )
              }
            />
            <InfoRow
              label={t('amount')}
              value={`${payment.amount.toLocaleString('vi-VN')}đ`}
              valueClassName='text-primary font-semibold'
            />
            <InfoRow
              label={t('transfer_content')}
              value={payment.description}
              onCopy={() =>
                copyToClipboard(
                  payment.description,
                  t('transfer_content').toLowerCase(),
                )
              }
            />
          </div>

          <p className='text-muted-foreground pb-1 text-center text-xs'>
            {t('waiting_confirmation')}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface InfoRowProps {
  label: string
  value: string
  onCopy?: () => void
  valueClassName?: string
}

function InfoRow({ label, value, onCopy, valueClassName }: InfoRowProps) {
  return (
    <div className='flex items-center justify-between border-b py-2 last:border-0'>
      <span className='text-muted-foreground text-sm'>{label}</span>
      <div className='flex items-center gap-1.5'>
        <span className={cn('text-sm font-medium', valueClassName)}>
          {value}
        </span>
        {onCopy && (
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label={label}
            onClick={onCopy}
          >
            <Copy />
          </Button>
        )}
      </div>
    </div>
  )
}
