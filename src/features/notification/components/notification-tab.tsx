'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { AppPagination } from '@/components/shared/pagination'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { notificationPageSchema } from '@/features/account/account.schema'
import PathReminderSetting from '@/features/learning-path/components/path-reminder-setting'
import NotificationItemContent from '@/features/notification/components/notification-item'
import { PushSetting } from '@/features/notification/components/push-setting'
import { useOpenNotification } from '@/features/notification/hooks/use-open-notification'
import { usePush } from '@/features/notification/hooks/use-push'
import { NOTIFICATION_PAGE_SIZE } from '@/features/notification/notification.constants'
import {
  useMarkAllAsReadMutation,
  useNotificationListQuery,
  useUnreadCountQuery,
} from '@/features/notification/notification.query'
import { useValidatedSearchParams } from '@/hooks'
import { Bell } from 'lucide-react'
import { useEffect } from 'react'

export default function NotificationTab() {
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
  const push = usePush()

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
    <div className='flex flex-col gap-5'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Tabs
          value={unreadOnly ? 'unread' : 'all'}
          onValueChange={(value) =>
            setParams({ unread: value === 'unread' ? 'true' : undefined })
          }
          className='w-full max-w-60'
        >
          <TabsList variant='segmented' aria-label='Lọc thông báo'>
            <TabsTrigger value='all'>Tất cả</TabsTrigger>
            <TabsTrigger value='unread'>Chưa đọc</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button
          variant='link'
          disabled={!unread?.data.count || isPending}
          onClick={() => markAllAsRead()}
          className='h-11 p-0 text-[15px] font-semibold'
        >
          Đọc hết
        </Button>
      </div>

      {isLoading || isPastEnd ? (
        <Skeleton className='h-72 rounded-xl' />
      ) : isError ? (
        <ErrorState
          title='Chưa tải được thông báo'
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          bordered={false}
          icon={<Bell />}
          title={
            unreadOnly ? 'Bạn đã đọc hết thông báo' : 'Chưa có thông báo nào'
          }
        />
      ) : (
        <div>
          <ul className='divide-y border-t'>
            {items.map((notification) => (
              <li key={notification.id}>
                <Button
                  variant='ghost'
                  onClick={() => open(notification)}
                  className='h-auto w-full rounded-none px-0 py-4 text-base whitespace-normal'
                >
                  <NotificationItemContent notification={notification} />
                </Button>
              </li>
            ))}
          </ul>
          <AppPagination meta={data?.meta} />
        </div>
      )}
      <PathReminderSetting isPushOn={push.isOn} />
      <PushSetting {...push} />
    </div>
  )
}
