'use client'

import { UserAvatar } from '@/components/shared/user-avatar'
import { Button } from '@/components/ui/button'
import { getGroupLabel } from '@/constants'
import { useAuth } from '@/hooks'
import { ChevronsUpDown } from 'lucide-react'
import { AdminAccountMenu } from './admin-account-menu'
import { AdminBrand } from './admin-brand'
import { AdminNavLinks } from './admin-nav-links'
import { AttentionBell } from './attention-bell'

export function AdminSidebar() {
  const { user } = useAuth()
  const name = user?.fullName || user?.email || ''

  return (
    <aside className='border-border bg-card sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r md:flex'>
      <div className='flex items-center justify-between py-4 pr-3.5 pl-5'>
        <AdminBrand />
        <AttentionBell />
      </div>
      <div className='min-h-0 flex-1 [scrollbar-width:thin] overflow-y-auto px-3.5 pb-4'>
        <AdminNavLinks />
      </div>
      <div className='border-border border-t p-2'>
        <AdminAccountMenu side='top' align='start' className='w-56'>
          <Button
            variant='ghost'
            className='h-13 w-full justify-start gap-2.5 rounded-xl px-2'
          >
            <UserAvatar name={name} src={user?.avatarUrl} className='size-9' />
            <span className='grid min-w-0 flex-1 text-left leading-tight'>
              <span className='truncate text-[15px] font-semibold'>{name}</span>
              <span className='text-muted-foreground truncate text-[13px] font-normal'>
                {user?.group && getGroupLabel(user.group.name)}
              </span>
            </span>
            <ChevronsUpDown />
          </Button>
        </AdminAccountMenu>
      </div>
    </aside>
  )
}
