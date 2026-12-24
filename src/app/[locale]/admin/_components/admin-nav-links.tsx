'use client'

import { usePermission } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import { cn } from 'cn'
import { ADMIN_NAV_GROUPS, isActiveNavItem } from './admin-nav'

interface AdminNavLinksProps {
  onNavigate?: () => void
}

export function AdminNavLinks({ onNavigate }: AdminNavLinksProps) {
  const pathname = usePathname()
  const { can } = usePermission()

  const groups = ADMIN_NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => can(item.permission)),
  })).filter((group) => group.items.length > 0)

  return (
    <nav aria-label='Quản trị' className='flex flex-col gap-3'>
      {groups.map(({ label, items }) => (
        <div key={label}>
          <p className='text-muted-foreground px-3 pb-1 text-[13px]'>{label}</p>
          <ul className='space-y-0.5'>
            {items.map(({ href, title, icon: Icon }) => {
              const active = isActiveNavItem(pathname, href)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium',
                      active
                        ? 'bg-mint-strong text-mint-foreground font-bold'
                        : 'text-foreground/80 hover:bg-accent',
                    )}
                  >
                    <Icon className='size-5 shrink-0' />
                    {title}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
