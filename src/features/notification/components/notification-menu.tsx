import {
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { Empty, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import EnablePushItem from '@/features/notification/components/enable-push-item'
import NotificationItemContent from '@/features/notification/components/notification-item'
import { useOpenNotification } from '@/features/notification/hooks/use-open-notification'
import {
  NOTIFICATION_DROPDOWN_LIMIT,
  NOTIFICATION_LIST_PATH,
} from '@/features/notification/notification.constants'
import {
  useMarkAllAsReadMutation,
  useNotificationListQuery,
} from '@/features/notification/notification.query'
import { Link, usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { useTranslations } from 'next-intl'

export default function NotificationMenu({
  unreadCount,
}: {
  unreadCount: number
}) {
  const t = useTranslations('notification')
  const pathname = usePathname()
  const open = useOpenNotification()
  const { mutate: markAllAsRead, isPending } = useMarkAllAsReadMutation()
  const { data, isLoading, isError, refetch } = useNotificationListQuery({
    page: 1,
    limit: NOTIFICATION_DROPDOWN_LIMIT,
  })
  const items = data?.data ?? []

  return (
    <>
      <DropdownMenuLabel>{t('title')}</DropdownMenuLabel>
      <DropdownMenuItem
        disabled={unreadCount === 0 || isPending}
        onSelect={(event) => {
          event.preventDefault()
          markAllAsRead()
        }}
        className='text-muted-foreground cursor-pointer text-xs'
      >
        {t('mark_all')}
      </DropdownMenuItem>
      <DropdownMenuSeparator />

      <div className='max-h-[min(26rem,calc(100dvh-18rem))] overflow-y-auto'>
        {isLoading ? (
          <div className='space-y-2 p-2'>
            <Skeleton className='h-14 w-full' />
            <Skeleton className='h-14 w-full' />
          </div>
        ) : isError ? (
          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault()
              void refetch()
            }}
            className='text-destructive cursor-pointer'
          >
            {t('loading_error')}. {t('retry')}
          </DropdownMenuItem>
        ) : items.length === 0 ? (
          <Empty className='p-4 md:p-4'>
            <EmptyHeader>
              <EmptyTitle className='text-muted-foreground text-sm'>
                {t('empty')}
              </EmptyTitle>
            </EmptyHeader>
          </Empty>
        ) : (
          items.map((notification) => (
            <DropdownMenuItem
              key={notification.id}
              onSelect={() => open(notification)}
              className='cursor-pointer p-2'
            >
              <NotificationItemContent notification={notification} />
            </DropdownMenuItem>
          ))
        )}
      </div>

      <DropdownMenuSeparator />
      <EnablePushItem />
      <DropdownMenuItem asChild className='cursor-pointer justify-center'>
        <Link
          href={
            pathname.startsWith(route.admin)
              ? route.adminNotifications
              : NOTIFICATION_LIST_PATH
          }
        >
          {t('view_all')}
        </Link>
      </DropdownMenuItem>
    </>
  )
}
