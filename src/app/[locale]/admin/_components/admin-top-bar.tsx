'use client'

import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { usePathname } from '@/i18n/navigation'
import { Menu, UserRound } from 'lucide-react'
import { useState } from 'react'
import { AdminAccountMenu } from './admin-account-menu'
import { AdminBrand } from './admin-brand'
import { ADMIN_NAV_GROUPS, isActiveNavItem } from './admin-nav'
import { AdminNavLinks } from './admin-nav-links'
import { AttentionBell } from './attention-bell'

const NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((group) => group.items)

/** The frame on a phone: the menu opens in place, under the name of the page. */
export function AdminTopBar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const current = NAV_ITEMS.find(({ href }) => isActiveNavItem(pathname, href))

  return (
    <div className='bg-card md:hidden'>
      <header className='border-border flex min-h-15 items-center justify-between border-b py-2 pr-3 pl-4'>
        <AdminBrand />
        <div className='flex'>
          <AttentionBell />
          <AdminAccountMenu align='end'>
            <Button
              variant='ghost'
              size='icon-touch'
              aria-label='Tài khoản của bạn'
              className='text-muted-foreground'
            >
              <UserRound />
            </Button>
          </AdminAccountMenu>
        </div>
      </header>
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className='border-border border-b px-3'
      >
        <CollapsibleTrigger asChild>
          <Button
            variant='ghost'
            className='h-12 w-full justify-start gap-2.5 px-1 text-base font-semibold'
          >
            <Menu className='size-5' />
            {current?.title ?? 'Hồ sơ'}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className='pt-2 pb-4'>
          <AdminNavLinks onNavigate={() => setOpen(false)} />
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
