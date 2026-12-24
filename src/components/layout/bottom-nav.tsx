'use client'

import {
  isActivePath,
  PRACTICE_NAV,
  type NavItem,
} from '@/components/layout/learner-nav'
import { Link, usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { cn } from 'cn'
import { Home, LogIn } from 'lucide-react'

const GUEST_NAV: NavItem[] = [
  { href: route.home, label: 'Trang chủ', icon: Home },
  ...PRACTICE_NAV,
  { href: route.login, label: 'Đăng nhập', icon: LogIn },
]

interface BottomNavProps {
  isMember: boolean
  className?: string
}

export default function BottomNav({ isMember, className }: BottomNavProps) {
  const pathname = usePathname()
  const items = isMember ? PRACTICE_NAV : GUEST_NAV

  return (
    <nav
      aria-label='Điều hướng chính'
      className={cn(
        'bg-card sticky bottom-0 z-40 grid auto-cols-fr grid-flow-col border-t pb-[env(safe-area-inset-bottom)]',
        className,
      )}
    >
      {items.map(({ href, label, shortLabel, icon: Icon }) => {
        const active = isActivePath(pathname, href)
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex min-h-17 flex-col items-center justify-center gap-1 text-xs',
              active
                ? 'text-primary font-bold'
                : 'text-muted-foreground font-medium',
            )}
          >
            <Icon className='size-5.5' aria-hidden />
            {shortLabel ?? label}
          </Link>
        )
      })}
    </nav>
  )
}
