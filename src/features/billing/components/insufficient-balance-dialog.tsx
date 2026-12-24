'use client'

import { CoinIcon, Credit } from '@/components/shared/credit'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { getSafeReturnPath } from '@/utils/safe-redirect.util'

interface InsufficientBalanceDialogProps {
  open: boolean
  /** What the learner wants to pay for; without it no amount is shown */
  cost?: number
  returnUrl: string
  laterLabel?: string
  onLater?: () => void
  onClose: () => void
}

export function InsufficientBalanceDialog({
  open,
  cost,
  returnUrl,
  laterLabel = 'Để sau',
  onLater,
  onClose,
}: InsufficientBalanceDialogProps) {
  const balance = useAuth().user?.balance ?? 0
  const missing = cost === undefined ? 0 : cost - balance

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader className='items-center gap-3 text-center sm:text-center'>
          <span className='bg-sun grid size-16 place-items-center rounded-full'>
            <CoinIcon className='size-8' />
          </span>
          <DialogTitle className='flex items-center gap-1.5 text-xl'>
            {missing > 0 ? (
              <>
                Còn thiếu <Credit amount={missing} />
              </>
            ) : (
              'Bạn chưa đủ credit'
            )}
          </DialogTitle>
          <DialogDescription className='text-base'>
            {missing > 0 ? (
              <>
                Bài này cần <Credit amount={cost!} />, bạn đang có{' '}
                <Credit amount={balance} />.
              </>
            ) : (
              'Nạp thêm để làm tiếp nhé.'
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className='flex-col gap-2 sm:flex-col'>
          <Button asChild size='xl'>
            <Link
              href={`${route.payment}?returnUrl=${encodeURIComponent(getSafeReturnPath(returnUrl))}`}
              onClick={onClose}
            >
              Nạp thêm
            </Link>
          </Button>
          <Button
            variant='ghost'
            size='xl'
            onClick={() => {
              onClose()
              onLater?.()
            }}
          >
            {laterLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
