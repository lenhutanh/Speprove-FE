'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import NotificationMenu from '@/features/notification/components/notification-menu'
import {
  NOTIFICATION_BADGE_MAX,
  NOTIFICATION_LIST_PATH,
} from '@/features/notification/notification.constants'
import { useUnreadCountQuery } from '@/features/notification/notification.query'
import { useAuth } from '@/hooks'
import { Bell } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { ComponentProps } from 'react'

export default function NotificationBell({
  listPath = NOTIFICATION_LIST_PATH,
  variant = 'outline',
  size = 'icon',
}: {
  listPath?: string
} & Pick<ComponentProps<typeof Button>, 'variant' | 'size'>) {
  const t = useTranslations('notification')
  const { isAuthenticated } = useAuth()
  const { data } = useUnreadCountQuery(isAuthenticated)

  if (!isAuthenticated) return null

  const unreadCount = data?.data.count ?? 0

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          aria-label={t('bell_label', { count: String(unreadCount) })}
        >
          <span className='relative'>
            <Bell className='h-[1.2rem] w-[1.2rem]' />
            {unreadCount > 0 && (
              <Badge
                variant='destructive'
                className='absolute -top-2.5 left-2.5 h-5 min-w-5 px-1 tabular-nums'
              >
                {unreadCount > NOTIFICATION_BADGE_MAX
                  ? `${NOTIFICATION_BADGE_MAX}+`
                  : unreadCount}
              </Badge>
            )}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        collisionPadding={16}
        className='w-104 max-w-[calc(100vw-2rem)]'
      >
        <NotificationMenu unreadCount={unreadCount} listPath={listPath} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
