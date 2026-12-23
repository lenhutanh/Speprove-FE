'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import { ErrorState } from '@/components/shared/error-state'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useAttemptQuery } from '@/features/practice/attempt.query'
import { AttemptDetailTabs } from './attempt-detail-tabs'

interface AttemptDetailDialogProps {
  /** Null keeps the dialog closed */
  attemptId: string | null
  title: string
  onClose: () => void
}

/** The scored answer, opened from a page that is not the one of its question. */
export default function AttemptDetailDialog({
  attemptId,
  title,
  onClose,
}: AttemptDetailDialogProps) {
  const { data, isError, refetch } = useAttemptQuery(attemptId ?? '', {
    enabled: attemptId !== null,
  })
  const detail = data?.data

  return (
    <Dialog
      open={attemptId !== null}
      onOpenChange={(isOpen) => !isOpen && onClose()}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-3xl'>
        <DialogHeader>
          <DialogTitle className='pr-6 text-lg leading-snug'>
            {title}
          </DialogTitle>
          <DialogDescription className='sr-only'>
            Bài nói và nhận xét chi tiết
          </DialogDescription>
        </DialogHeader>
        {isError ? (
          <ErrorState
            title='Chưa mở được bài này'
            onRetry={() => void refetch()}
          />
        ) : detail ? (
          <div className='min-w-0 space-y-4'>
            {detail.audioUrl && (
              <AudioPlayer url={detail.audioUrl} variant='full' />
            )}
            <AttemptDetailTabs detail={detail} />
          </div>
        ) : (
          <Skeleton className='h-80 rounded-xl' />
        )}
      </DialogContent>
    </Dialog>
  )
}
