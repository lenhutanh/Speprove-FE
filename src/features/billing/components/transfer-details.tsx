import { InfoRow } from '@/components/shared/info-row'
import { Button } from '@/components/ui/button'
import { BANK_BIN_MAP } from '@/features/billing/payment.constants'
import type { PaymentResponse } from '@/features/billing/payment.type'
import { formatVnd } from '@/utils'
import { saveCanvas } from '@/utils/save-canvas.util'
import { Download } from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import { useRef } from 'react'
import { toast } from 'sonner'

/** Sharp enough to scan from a saved picture */
const QR_PIXELS = 520
const QR_FILE_NAME = 'speprove-qr.png'

interface TransferDetailsProps {
  payment: PaymentResponse
  timeLeft: string
  onPickPackage: () => void
}

export function TransferDetails({
  payment,
  timeLeft,
  onPickPackage,
}: TransferDetailsProps) {
  const qrRef = useRef<HTMLCanvasElement>(null)

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    toast.success('Đã sao chép')
  }

  return (
    <section className='bg-card mx-auto grid w-full max-w-215 gap-7 rounded-xl border px-5 py-5.5 sm:px-6 md:grid-cols-[2fr_3fr]'>
      <div className='flex flex-col items-center gap-3.5'>
        <QRCodeCanvas
          ref={qrRef}
          role='img'
          aria-label='Mã QR chuyển khoản'
          value={payment.qrCode}
          size={QR_PIXELS}
          marginSize={2}
          className='size-auto! w-full! max-w-65 rounded-2xl border'
        />
        <p className='text-muted-foreground text-[15px]'>
          Mã hết hạn sau{' '}
          <strong role='timer' className='text-foreground tabular-nums'>
            {timeLeft}
          </strong>
        </p>
        <Button
          variant='soft'
          size='touch'
          className='md:hidden'
          onClick={() =>
            qrRef.current && void saveCanvas(qrRef.current, QR_FILE_NAME)
          }
        >
          <Download />
          Lưu mã, mở app ngân hàng
        </Button>
      </div>
      <div className='flex flex-col gap-3.5'>
        <h1 className='text-2xl font-bold tracking-tight sm:text-3xl'>
          Chuyển {formatVnd(payment.amount)}
        </h1>
        <div className='border-t'>
          <InfoRow
            size='touch'
            label='Ngân hàng'
            value={BANK_BIN_MAP[payment.bin] ?? 'Quét mã để xem'}
          />
          <InfoRow
            size='touch'
            label='Chủ tài khoản'
            value={payment.accountName}
          />
          <InfoRow
            size='touch'
            label='Số tài khoản'
            value={payment.accountNumber}
            onCopy={() => void copy(payment.accountNumber)}
          />
          <InfoRow
            size='touch'
            label='Nội dung'
            value={payment.description}
            onCopy={() => void copy(payment.description)}
          />
        </div>
        <p
          role='status'
          className='bg-sun text-sun-foreground rounded-xl px-4 py-3.5 text-[15px]'
        >
          Đang chờ ngân hàng xác nhận. Bạn cứ để trang này mở, credit tự vào.
        </p>
        <Button
          variant='outline'
          size='xl'
          onClick={onPickPackage}
          className='self-start'
        >
          Chọn gói khác
        </Button>
      </div>
    </section>
  )
}
