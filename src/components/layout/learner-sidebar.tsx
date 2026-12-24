'use client'

import AccountMenu from '@/components/layout/account-menu'
import {
  isActivePath,
  PATH_NAV,
  PRACTICE_NAV,
  type NavItem,
} from '@/components/layout/learner-nav'
import { BrandLogo } from '@/components/shared/brand-logo'
import { Credit } from '@/components/shared/credit'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { useAuth } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { ChevronsUpDown } from 'lucide-react'
import type { ReactNode } from 'react'

function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname()

  return (
    <SidebarMenu>
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActivePath(pathname, href)
        return (
          <SidebarMenuItem key={href}>
            <SidebarMenuButton
              asChild
              isActive={active}
              className='h-12 gap-3 rounded-xl px-3 text-[15px] data-[active=true]:font-bold [&>svg]:size-5'
            >
              <Link href={href} aria-current={active ? 'page' : undefined}>
                <Icon />
                <span>{label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )
      })}
    </SidebarMenu>
  )
}

export default function LearnerSidebar({
  notifications,
}: {
  notifications?: ReactNode
}) {
  const { user } = useAuth()
  const pathname = usePathname()
  const displayName = user?.fullName || user?.email || ''

  return (
    <Sidebar
      collapsible='none'
      className='border-sidebar-border sticky top-0 hidden h-svh shrink-0 border-r md:flex'
    >
      <SidebarHeader className='flex-row items-center justify-between px-4 pt-5'>
        <Link href={route.learningPath}>
          <BrandLogo />
        </Link>
        {notifications}
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label='Điều hướng chính'>
          <SidebarGroup className='px-3'>
            <SidebarGroupContent>
              <NavLinks items={PATH_NAV} />
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup className='px-3'>
            <SidebarGroupLabel className='px-3 text-[13px]'>
              Luyện tự do
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <NavLinks items={PRACTICE_NAV} />
            </SidebarGroupContent>
          </SidebarGroup>
        </nav>
      </SidebarContent>

      <SidebarFooter className='gap-3 p-0'>
        <Link
          href={route.home}
          className='text-muted-foreground hover:text-foreground mx-3 flex min-h-11 items-center px-3 text-sm'
        >
          Giới thiệu Speprove
        </Link>
        <div className='bg-sun text-sun-foreground mx-3 flex items-center justify-between gap-2 rounded-xl p-3.5'>
          <Credit
            amount={user?.balance ?? 0}
            className='text-xl leading-7 font-bold'
          />
          <Button
            asChild
            variant='ghost'
            size='touch'
            className='bg-card hover:bg-card/80 rounded-lg px-4 text-sm'
          >
            <Link
              href={`${route.payment}?returnUrl=${encodeURIComponent(pathname)}`}
            >
              Nạp
            </Link>
          </Button>
        </div>
        <div className='border-sidebar-border border-t p-2'>
          <AccountMenu side='top' align='start' className='w-56'>
            <SidebarMenuButton size='lg' className='h-13 gap-2.5 rounded-xl'>
              <UserAvatar
                name={displayName}
                src={user?.avatarUrl}
                className='size-9'
              />
              <span className='grid min-w-0 flex-1 text-left leading-tight'>
                <span className='truncate text-[15px] font-semibold'>
                  {displayName}
                </span>
                <span className='text-muted-foreground truncate text-[13px]'>
                  {user?.email}
                </span>
              </span>
              <ChevronsUpDown />
            </SidebarMenuButton>
          </AccountMenu>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
