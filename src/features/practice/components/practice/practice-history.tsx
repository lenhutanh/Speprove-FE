'use client'

import { useSocket } from '@/components/providers/socket-provider'
import { Skeleton } from '@/components/ui/skeleton'
import { SOCKET_EVENTS } from '@/constants'
import RedoComparison from '@/features/learning-path/components/redo-comparison'
import { ATTEMPT_STATUS } from '@/features/practice/attempt.constants'
import {
  attemptKeys,
  storeAttemptStages,
  useAttemptListQuery,
} from '@/features/practice/attempt.query'
import { AttemptUpdatedPayload } from '@/features/practice/attempt.type'
import HistoryItem from '@/features/practice/components/practice/history-item'
import { useAuth } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { useQueryClient } from '@tanstack/react-query'
import { CalendarIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'

export default function PracticeHistory({
  questionId,
  refreshSignal = 0,
}: {
  questionId: string
  refreshSignal?: number
}) {
  const t = useTranslations('practice.history')
  const [openAttemptId, setOpenAttemptId] = useState<string | null>(null)
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const { socket, isConnected } = useSocket()
  const { data, isLoading } = useAttemptListQuery({
    enabled: !!questionId && isAuthenticated,
    params: { questionId },
    refetchInterval: (query) => {
      if (isConnected) return false
      const histories = query.state.data?.data ?? []

      return histories.some(
        (item) =>
          item.status === ATTEMPT_STATUS.PENDING ||
          item.status === ATTEMPT_STATUS.SCORING,
      )
        ? 2500
        : false
    },
  })
  const histories = data?.data || []
  const [latest, first] = histories.filter(
    (item) => item.status === ATTEMPT_STATUS.DONE,
  )
  const isLatestScored = Boolean(latest) && latest === histories[0]

  const pathname = usePathname()

  useEffect(() => {
    if (!refreshSignal || !questionId) return

    void queryClient.invalidateQueries({
      queryKey: attemptKeys.list({ questionId }),
    })
  }, [queryClient, questionId, refreshSignal])

  useEffect(() => {
    if (!socket) return

    const handleAttemptUpdated = (payload: AttemptUpdatedPayload) => {
      storeAttemptStages(queryClient, payload)

      if (payload.questionId === questionId) {
        void queryClient.invalidateQueries({
          queryKey: attemptKeys.list({ questionId }),
        })
        void queryClient.invalidateQueries({
          queryKey: attemptKeys.detail(payload.attemptId),
        })
        void queryClient.invalidateQueries({
          queryKey: attemptKeys.practiceSummaries,
        })
      }
    }

    socket.on(SOCKET_EVENTS.ATTEMPT_UPDATED, handleAttemptUpdated)

    return () => {
      socket.off(SOCKET_EVENTS.ATTEMPT_UPDATED, handleAttemptUpdated)
    }
  }, [socket, queryClient, questionId])

  if (!isAuthenticated) {
    return (
      <div className='flex h-full flex-col items-center justify-center gap-2 px-4 text-center'>
        <p className='text-muted-foreground text-xs leading-relaxed'>
          {t('login_prefix')}{' '}
          <Link
            href={`${route.login}?returnUrl=${encodeURIComponent(pathname)}`}
            className='font-bold'
          >
            {t('login_link')}
          </Link>{' '}
          {t('login_suffix')} <br /> {t('login_history')}
        </p>
      </div>
    )
  }

  return (
    <div className='h-full space-y-2 overflow-y-auto p-3'>
      {isLoading &&
        Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className='h-14 rounded-lg' />
        ))}

      {!isLoading && histories.length === 0 && (
        <div className='flex h-full flex-col items-center justify-center gap-2 px-4 text-center'>
          <div className='bg-muted flex h-8 w-8 items-center justify-center rounded-full'>
            <CalendarIcon className='text-muted-foreground h-4 w-4' />
          </div>
          <p className='text-muted-foreground text-xs leading-relaxed'>
            {t('empty')}
            <br />
            {t('empty_hint')}
          </p>
        </div>
      )}

      {isLatestScored && latest.summary && first?.summary && (
        <RedoComparison first={first.summary} latest={latest.summary} />
      )}

      {!isLoading &&
        histories.map((h) => (
          <HistoryItem
            key={h.id}
            history={h}
            open={openAttemptId === h.id}
            onOpenChange={(open) => setOpenAttemptId(open ? h.id : null)}
          />
        ))}
    </div>
  )
}
