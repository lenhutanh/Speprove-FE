'use client'

import {
  PRACTICE_NAV,
  PRICING_NAV,
  type NavLink,
} from '@/components/layout/learner-nav'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { Menu } from 'lucide-react'

export default function NavMenu({ className }: { className?: string }) {
  const { isAuthenticated } = useAuth()
  const items: NavLink[] = [...PRACTICE_NAV, PRICING_NAV]
  if (!isAuthenticated) {
    items.push({ href: route.register, label: 'Tạo tài khoản' })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon-touch'
          aria-label='Mở menu'
          className={className}
        >
          <Menu />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='min-w-52 rounded-xl p-1.5'>
        {items.map(({ href, label }) => (
          <DropdownMenuItem
            key={href}
            asChild
            className='min-h-11 cursor-pointer rounded-lg px-3 text-base'
          >
            <Link href={href}>{label}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
