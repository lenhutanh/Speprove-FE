import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useNavigate } from '@/hooks'
import { getSafeReturnPath } from '@/utils/safe-redirect.util'
import { CheckCircle2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface SuccessDialogProps {
  open: boolean
  points: number
  onClose: () => void
  returnUrl: string
}

export function SuccessDialog({
  open,
  points,
  onClose,
  returnUrl,
}: SuccessDialogProps) {
  const t = useTranslations('payment')
  const navigate = useNavigate()

  const handleContinue = () => {
    onClose()
    navigate(getSafeReturnPath(returnUrl))
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader className='items-center text-center'>
          <div className='mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 dark:bg-green-950/30'>
            <CheckCircle2 className='h-7 w-7 text-green-600 dark:text-green-400' />
          </div>
          <DialogTitle className='text-center'>
            {t('success_title')}
          </DialogTitle>
          <DialogDescription className='text-center'>
            {t('success_message', { points: String(points) })}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className='flex-col gap-2 sm:flex-col'>
          <Button className='w-full' onClick={handleContinue}>
            {t('continue_experience')}
          </Button>
          <Button variant='outline' className='w-full' onClick={onClose}>
            {t('close')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
