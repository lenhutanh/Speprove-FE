'use client'

import {
  isActivePath,
  PRACTICE_NAV,
  PRICING_NAV,
} from '@/components/layout/learner-nav'
import { Link, usePathname } from '@/i18n/navigation'
import { cn } from 'cn'

export default function NavBar({ className }: { className?: string }) {
  const pathname = usePathname()

  return (
    <nav
      aria-label='Điều hướng chính'
      className={cn('flex items-center gap-x-7', className)}
    >
      {[...PRACTICE_NAV, PRICING_NAV].map(({ href, label }) => {
        const active = isActivePath(pathname, href)
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'hover:text-foreground flex min-h-11 items-center text-[15px] font-medium transition-colors',
              active ? 'text-primary font-semibold' : 'text-muted-foreground',
            )}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
