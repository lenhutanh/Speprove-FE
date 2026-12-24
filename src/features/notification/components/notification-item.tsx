import { NotificationItem } from '@/features/notification/notification.type'
import { cn } from 'cn'
import { formatDistanceToNow } from 'date-fns'
import { vi } from 'date-fns/locale'

export default function NotificationItemContent({
  notification,
}: {
  notification: NotificationItem
}) {
  const isUnread = !notification.readAt

  return (
    <span className='flex w-full items-start gap-3.5 text-left'>
      <span
        role={isUnread ? 'img' : undefined}
        aria-label={isUnread ? 'Chưa đọc' : undefined}
        className={cn(
          'mt-1.75 size-2.5 shrink-0 rounded-full',
          isUnread && 'bg-destructive',
        )}
      />
      <span className='min-w-0 flex-1 font-normal'>
        <span
          className={cn(
            'block wrap-break-word',
            isUnread ? 'font-bold' : 'font-medium',
          )}
        >
          {notification.title}
        </span>
        <span className='text-foreground/80 block wrap-break-word'>
          {notification.body}
        </span>
        <span className='text-muted-foreground block text-sm'>
          {formatDistanceToNow(new Date(notification.createdAt), {
            addSuffix: true,
            locale: vi,
          })}
        </span>
      </span>
    </span>
  )
}
