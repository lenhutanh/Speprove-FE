import { NotificationItem } from '@/features/notification/notification.type'
import { cn } from 'cn'
import { formatDistanceToNow } from 'date-fns'
import { vi } from 'date-fns/locale'
import { Bell, Coins } from 'lucide-react'

export default function NotificationItemContent({
  notification,
}: {
  notification: NotificationItem
}) {
  const Icon = notification.refType === 'payment' ? Coins : Bell
  const unread = !notification.readAt

  return (
    <div className='flex w-full items-start gap-3'>
      <div className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg'>
        <Icon className='size-4' />
      </div>
      <div className='min-w-0 flex-1 space-y-1'>
        <p
          className={cn(
            'text-sm wrap-break-word',
            unread ? 'font-semibold' : 'font-medium',
          )}
        >
          {notification.title}
        </p>
        <p className='text-muted-foreground text-sm font-normal wrap-break-word'>
          {notification.body}
        </p>
        <p className='text-muted-foreground text-xs font-normal'>
          {formatDistanceToNow(new Date(notification.createdAt), {
            addSuffix: true,
            locale: vi,
          })}
        </p>
      </div>
      {unread && (
        <span
          data-testid='unread-dot'
          className='bg-primary mt-1.5 size-2 shrink-0 rounded-full'
        />
      )}
    </div>
  )
}
