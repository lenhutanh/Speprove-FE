'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { Badge } from '@/components/ui/badge'
import { BAND_SCORE_BADGE_VARIANTS } from '@/constants'
import {
  ATTEMPT_STATUS,
  AttemptStatus,
} from '@/features/practice/attempt.constants'
import {
  attemptKeys,
  useAttemptQuery,
  useAttemptStages,
  useToggleShareMutation,
} from '@/features/practice/attempt.query'
import {
  AttemptDetail,
  AttemptListItem,
} from '@/features/practice/attempt.type'
import { AttemptDetailTabs } from '@/features/practice/components/attempt-detail/attempt-detail-tabs'
import { FailureNotice } from '@/features/practice/components/practice/failure-notice'
import { StageSteps } from '@/features/practice/components/practice/stage-steps'
import { getBandScoreMeta } from '@/lib'
import { useQueryClient } from '@tanstack/react-query'
import { cn } from 'cn'
import { formatDistanceToNow } from 'date-fns'
import { vi } from 'date-fns/locale'
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  Loader2,
  Lock,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

interface HistoryItemProps {
  history: AttemptListItem
  open: boolean
  onOpenChange: (open: boolean) => void
}

function getAttemptStatusMeta(status: AttemptStatus) {
  switch (status) {
    case ATTEMPT_STATUS.PENDING:
      return { labelKey: 'status_preparing' } as const
    case ATTEMPT_STATUS.SCORING:
      return { labelKey: 'status_processing' } as const
    case ATTEMPT_STATUS.DONE:
      return { labelKey: 'status_completed' } as const
    default:
      return { labelKey: 'status_failed' } as const
  }
}

export default function HistoryItem({
  history,
  open,
  onOpenChange,
}: HistoryItemProps) {
  const t = useTranslations('practice.history')
  const [shareDialogOpen, setShareDialogOpen] = useState(false)
  const toggleShareMutation = useToggleShareMutation()
  const queryClient = useQueryClient()
  const status = history.status
  const isCompleted = status === ATTEMPT_STATUS.DONE
  const isFailed = status === ATTEMPT_STATUS.FAILED
  const isScoring = status === ATTEMPT_STATUS.SCORING
  const statusMeta = getAttemptStatusMeta(status)
  const isRefunded = !!history.refundedAt
  const labelKey =
    isFailed && isRefunded ? 'status_refunded' : statusMeta.labelKey
  const stages = useAttemptStages(history.id)
  const { data: detailRes, isLoading: isDetailLoading } = useAttemptQuery(
    history.id,
    {
      enabled: open && isCompleted,
    },
  )

  const detail = detailRes?.data
  const partialDetail: AttemptDetail = {
    ...history,
    transcript: history.summary?.transcriptPreview || '',
  }
  const summary = detail?.summary ?? history.summary
  const { createdAt } = history
  const audioUrl = detail?.audioUrl
  const timeAgo = formatDistanceToNow(new Date(createdAt), {
    addSuffix: true,
    locale: vi,
  })

  const overall = summary?.overall
  const bandScoreMeta = getBandScoreMeta(overall)

  const onToggleShare = () => {
    toggleShareMutation.mutate(
      { id: history.id, isPublic: !history.isPublic },
      {
        onSuccess: (res) => {
          if (res.success) {
            void queryClient.invalidateQueries({
              queryKey: attemptKeys.list({ questionId: history.questionId }),
            })
          }
        },
      },
    )
  }

  return (
    <>
      <div
        className={cn(
          'overflow-hidden rounded-lg border',
          open ? 'border-foreground/40' : 'border-border/60',
        )}
      >
        <button
          disabled={isFailed}
          onClick={() => onOpenChange(!open)}
          className={cn(
            'enabled:hover:bg-muted/40 flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 transition-colors sm:grid sm:grid-cols-[150px_120px_1fr_100px_24px] sm:gap-3',
            open ? 'bg-muted/40' : 'bg-background',
          )}
          style={{ borderRadius: open ? '8px 8px 0 0' : undefined }}
        >
          <span className='text-muted-foreground truncate text-left text-sm'>
            {timeAgo}
          </span>

          <div className='flex justify-start'>
            {isCompleted && overall != null ? (
              <Badge
                variant='outline'
                className={cn(
                  'rounded-md px-2 py-0.5 text-sm font-bold whitespace-nowrap',
                  BAND_SCORE_BADGE_VARIANTS[bandScoreMeta.variant],
                )}
              >
                Band {overall.toFixed(1)}
                {history.summary?.estimated && (
                  <span className='ml-1 text-xs font-normal'>
                    {t('estimated')}
                  </span>
                )}
              </Badge>
            ) : (
              <Badge
                variant='outline'
                className={cn(
                  'gap-1 rounded-md px-2 py-0.5 text-sm font-normal whitespace-nowrap',
                  isFailed
                    ? isRefunded
                      ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400'
                      : 'border-destructive text-destructive'
                    : 'border-border text-muted-foreground bg-transparent',
                )}
              >
                {status === ATTEMPT_STATUS.PENDING && (
                  <Clock className='size-3.5' />
                )}
                {isScoring && <Loader2 className='size-3.5 animate-spin' />}
                {isFailed && <AlertCircle className='size-3.5' />}
                {t(labelKey)}
              </Badge>
            )}
          </div>

          <div className='hidden sm:block' />

          <div className='flex justify-end'>
            {isCompleted ? (
              <Badge
                variant={history.isPublic ? 'default' : 'secondary'}
                className='cursor-pointer gap-1 px-2 sm:px-2.5'
                onClick={(e) => {
                  e.stopPropagation()
                  setShareDialogOpen(true)
                }}
              >
                {history.isPublic ? (
                  <Globe className='h-3 w-3' />
                ) : (
                  <Lock className='h-3 w-3' />
                )}
                <span className='hidden sm:inline'>
                  {history.isPublic ? t('public') : t('private')}
                </span>
              </Badge>
            ) : null}
          </div>

          <div className='flex justify-end'>
            {isFailed ? null : open ? (
              <ChevronDown className='text-muted-foreground h-3.5 w-3.5' />
            ) : (
              <ChevronRight className='text-muted-foreground h-3.5 w-3.5' />
            )}
          </div>
        </button>

        {isFailed && (
          <div className='border-border border-t'>
            <FailureNotice
              code={history.failure?.code}
              refundedAt={history.refundedAt}
            />
          </div>
        )}

        {open && !isFailed && (
          <div className='border-border border-t'>
            {audioUrl && (
              <div className='border-border bg-muted/20 p-4'>
                <AudioPlayer url={audioUrl} variant='full' />
              </div>
            )}

            {isScoring && (
              <div className='px-3 py-3'>
                <StageSteps stages={stages} />
              </div>
            )}

            {isCompleted && isDetailLoading ? (
              <div className='text-muted-foreground px-3 py-3 text-sm'>
                {t('loading_analysis')}
              </div>
            ) : (
              (isCompleted ? detail : partialDetail) && (
                <AttemptDetailTabs
                  detail={isCompleted ? detail! : partialDetail}
                />
              )
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        title={
          history.isPublic ? t('make_private_title') : t('make_public_title')
        }
        description={
          history.isPublic ? t('make_private_desc') : t('make_public_desc')
        }
        cancelLabel={t('cancel')}
        confirmLabel={t('confirm')}
        isLoading={toggleShareMutation.isPending}
        onConfirm={onToggleShare}
      />
    </>
  )
}
