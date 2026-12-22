'use client'

import { AppPagination } from '@/components/shared/pagination'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { notificationPageSchema } from '@/features/account/account.schema'
import NotificationItemContent from '@/features/notification/components/notification-item'
import { useOpenNotification } from '@/features/notification/hooks/use-open-notification'
import { NOTIFICATION_PAGE_SIZE } from '@/features/notification/notification.constants'
import {
  useMarkAllAsReadMutation,
  useNotificationListQuery,
  useUnreadCountQuery,
} from '@/features/notification/notification.query'
import { useValidatedSearchParams } from '@/hooks'
import { Bell } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'

export default function NotificationTab() {
  const t = useTranslations('notification')
  const { params, setParams } = useValidatedSearchParams(notificationPageSchema)
  const unreadOnly = params.unread === 'true'
  const page = Math.max(Number(params.page) || 1, 1)

  const { data, isLoading, isError, isPlaceholderData, refetch } =
    useNotificationListQuery({
      page,
      limit: NOTIFICATION_PAGE_SIZE,
      unreadOnly: unreadOnly || undefined,
    })
  const { data: unread } = useUnreadCountQuery(true)
  const { mutate: markAllAsRead, isPending } = useMarkAllAsReadMutation()
  const open = useOpenNotification()

  const items = data?.data ?? []
  const totalPages = data?.meta?.totalPages
  const lastPage =
    !isPlaceholderData && totalPages !== undefined
      ? Math.max(totalPages, 1)
      : null
  const isPastEnd = lastPage !== null && page > lastPage

  useEffect(() => {
    if (!isPastEnd) return
    setParams({ page: lastPage > 1 ? String(lastPage) : undefined })
  }, [isPastEnd, lastPage, setParams])

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Tabs
          value={unreadOnly ? 'unread' : 'all'}
          onValueChange={(value) =>
            setParams({ unread: value === 'unread' ? 'true' : undefined })
          }
        >
          <TabsList>
            <TabsTrigger value='all'>{t('filter_all')}</TabsTrigger>
            <TabsTrigger value='unread'>{t('filter_unread')}</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button
          variant='outline'
          size='sm'
          disabled={!unread?.data.count || isPending}
          onClick={() => markAllAsRead()}
        >
          {t('mark_all')}
        </Button>
      </div>

      {isLoading || isPastEnd ? (
        <div className='space-y-3'>
          <Skeleton className='h-20 w-full rounded-xl' />
          <Skeleton className='h-20 w-full rounded-xl' />
          <Skeleton className='h-20 w-full rounded-xl' />
        </div>
      ) : isError ? (
        <div className='bg-card border-border flex flex-col items-center justify-center gap-3 rounded-xl border p-8 text-center'>
          <p className='text-destructive text-sm font-medium'>
            {t('loading_error')}
          </p>
          <Button variant='outline' size='sm' onClick={() => refetch()}>
            {t('retry')}
          </Button>
        </div>
      ) : items.length === 0 ? (
        <Empty className='py-12'>
          <EmptyHeader>
            <EmptyMedia variant='icon'>
              <Bell />
            </EmptyMedia>
            <EmptyTitle>{t(unreadOnly ? 'empty_unread' : 'empty')}</EmptyTitle>
            <EmptyDescription>{t('empty_desc')}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <div className='flex flex-col gap-3'>
            {items.map((notification) => (
              <Button
                key={notification.id}
                variant='ghost'
                onClick={() => open(notification)}
                className='bg-card h-auto w-full justify-start rounded-xl border p-4 text-left whitespace-normal'
              >
                <NotificationItemContent notification={notification} />
              </Button>
            ))}
          </div>
          <AppPagination meta={data?.meta} />
        </>
      )}
    </div>
  )
}
