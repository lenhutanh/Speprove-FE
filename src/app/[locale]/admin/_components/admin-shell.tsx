'use client'

import { logo } from '@/assets'
import { BreadcrumbLabelProvider } from '@/components/layout/breadcrumb-label'
import ThemeToggle from '@/components/layout/header/theme-toggle'
import { PermissionGuard } from '@/components/shared/permission-guard'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import NotificationBell from '@/features/notification/components/notification-bell'
import { useAuth, usePermission } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import { useLogoutMutation } from '@/queries'
import route from '@/routes'
import { getInitials } from '@/utils'
import {
  ArrowLeft,
  Bell,
  ChevronsUpDown,
  LogOut,
  UserCircle,
} from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'
import { AdminBreadcrumb } from './admin-breadcrumb'
import { ADMIN_NAV_GROUPS } from './admin-nav'

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { user } = useAuth()
  const { can } = usePermission()
  const { mutate: logout } = useLogoutMutation()

  const isActivePath = (href: string) => {
    if (href === route.admin) return pathname === route.admin
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <PermissionGuard fallback={<AdminShellSkeleton />}>
      <BreadcrumbLabelProvider>
        <SidebarProvider>
          <Sidebar collapsible='icon' variant='inset'>
            <SidebarHeader>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size='lg' asChild>
                    <Link href={route.admin}>
                      <Image
                        src={logo}
                        alt='Speprove'
                        width={32}
                        height={32}
                        className='size-8 shrink-0 rounded-lg'
                      />
                      <div className='grid flex-1 text-left text-sm leading-tight'>
                        <span className='truncate font-semibold'>Speprove</span>
                        <span className='text-muted-foreground truncate text-xs'>
                          CMS Quản trị
                        </span>
                      </div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
              {ADMIN_NAV_GROUPS.map((group) => {
                const visibleItems = group.items.filter((item) =>
                  can(item.permission),
                )
                if (visibleItems.length === 0) return null

                return (
                  <SidebarGroup key={group.label}>
                    <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                    <SidebarGroupContent>
                      <SidebarMenu>
                        {visibleItems.map((item) => {
                          const Icon = item.icon
                          const active =
                            !item.disabled && isActivePath(item.href)
                          return (
                            <SidebarMenuItem key={item.href}>
                              {item.disabled ? (
                                <SidebarMenuButton
                                  disabled
                                  tooltip={`${item.title} (Sắp có)`}
                                  className='text-muted-foreground/70 cursor-not-allowed'
                                >
                                  <Icon />
                                  <span>{item.title}</span>
                                </SidebarMenuButton>
                              ) : (
                                <SidebarMenuButton
                                  asChild
                                  isActive={active}
                                  tooltip={item.title}
                                  className='data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:hover:bg-primary/90 data-[active=true]:hover:text-primary-foreground'
                                >
                                  <Link href={item.href}>
                                    <Icon />
                                    <span>{item.title}</span>
                                  </Link>
                                </SidebarMenuButton>
                              )}
                            </SidebarMenuItem>
                          )
                        })}
                      </SidebarMenu>
                    </SidebarGroupContent>
                  </SidebarGroup>
                )
              })}
            </SidebarContent>

            <SidebarFooter>
              <SidebarMenu>
                <SidebarMenuItem>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuButton
                        size='lg'
                        className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
                      >
                        <Avatar className='size-8 rounded-lg'>
                          <AvatarImage
                            src={user?.avatarUrl}
                            alt={user?.fullName ?? 'Admin'}
                          />
                          <AvatarFallback className='rounded-lg'>
                            {getInitials(user?.fullName ?? 'AD')}
                          </AvatarFallback>
                        </Avatar>
                        <div className='grid flex-1 text-left text-sm leading-tight'>
                          <span className='truncate font-medium'>
                            {user?.fullName ?? 'Admin'}
                          </span>
                          <span className='text-muted-foreground truncate text-xs'>
                            {user?.email}
                          </span>
                        </div>
                        <ChevronsUpDown className='ml-auto size-4' />
                      </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
                      side='top'
                      align='end'
                      sideOffset={4}
                    >
                      <DropdownMenuLabel className='p-0 font-normal'>
                        <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
                          <Avatar className='size-8 rounded-lg'>
                            <AvatarImage
                              src={user?.avatarUrl}
                              alt={user?.fullName ?? 'Admin'}
                            />
                            <AvatarFallback className='rounded-lg'>
                              {getInitials(user?.fullName ?? 'AD')}
                            </AvatarFallback>
                          </Avatar>
                          <div className='grid flex-1 text-left text-sm leading-tight'>
                            <span className='truncate font-medium'>
                              {user?.fullName ?? 'Admin'}
                            </span>
                            <span className='text-muted-foreground truncate text-xs'>
                              {user?.email}
                            </span>
                          </div>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem asChild>
                          <Link href={route.adminAccount}>
                            <UserCircle className='size-4' />
                            <span>Tài khoản</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={route.adminNotifications}>
                            <Bell className='size-4' />
                            <span>Thông báo</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={route.home}>
                            <ArrowLeft className='size-4' />
                            <span>Về trang học viên</span>
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant='destructive'
                        onSelect={(e) => {
                          e.preventDefault()
                          logout()
                        }}
                      >
                        <LogOut className='size-4' />
                        <span>Đăng xuất</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>

          <SidebarInset className='min-w-0 overflow-x-hidden'>
            <header className='border-border flex h-12 shrink-0 items-center justify-between gap-2 border-b px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 lg:px-6'>
              <div className='flex min-w-0 items-center gap-2'>
                <SidebarTrigger className='-ml-1 shrink-0' />
                <Separator
                  orientation='vertical'
                  className='mx-1 data-[orientation=vertical]:h-4'
                />
                <AdminBreadcrumb />
              </div>

              <div className='flex shrink-0 items-center gap-2'>
                <NotificationBell />
                <ThemeToggle />
              </div>
            </header>

            <main className='flex min-w-0 flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6'>
              {children}
            </main>
          </SidebarInset>
        </SidebarProvider>
      </BreadcrumbLabelProvider>
    </PermissionGuard>
  )
}

function AdminShellSkeleton() {
  return (
    <div className='bg-sidebar flex min-h-svh w-full'>
      <aside className='hidden w-64 shrink-0 flex-col justify-between p-3 md:flex'>
        <div className='space-y-6'>
          <div className='flex items-center gap-2.5 px-2 py-1'>
            <Skeleton className='size-8 rounded-lg' />
            <div className='space-y-1.5'>
              <Skeleton className='h-3.5 w-20' />
              <Skeleton className='h-3 w-16' />
            </div>
          </div>

          <div className='space-y-4 px-2'>
            {Array.from({ length: 3 }).map((_, groupIdx) => (
              <div key={groupIdx} className='space-y-2'>
                <Skeleton className='h-3 w-20' />
                <div className='space-y-1.5'>
                  {Array.from({ length: 3 }).map((_, itemIdx) => (
                    <Skeleton key={itemIdx} className='h-8 w-full rounded-md' />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className='flex items-center gap-2.5 px-2 py-1'>
          <Skeleton className='size-8 rounded-lg' />
          <div className='flex-1 space-y-1.5'>
            <Skeleton className='h-3.5 w-24' />
            <Skeleton className='h-3 w-32' />
          </div>
        </div>
      </aside>

      <div className='flex flex-1 flex-col md:py-2 md:pr-2'>
        <div className='bg-background flex flex-1 flex-col overflow-hidden md:rounded-xl md:border md:shadow-sm'>
          <div className='border-border flex h-12 shrink-0 items-center justify-between border-b px-4 lg:px-6'>
            <div className='flex items-center gap-2'>
              <Skeleton className='size-7 rounded-md' />
              <Skeleton className='h-4 w-32' />
            </div>
            <div className='flex items-center gap-2'>
              <Skeleton className='size-8 rounded-md' />
              <Skeleton className='size-8 rounded-md' />
            </div>
          </div>

          <div className='flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6'>
            <div className='space-y-2'>
              <Skeleton className='h-7 w-44' />
              <Skeleton className='h-4 w-64' />
            </div>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className='h-28 rounded-xl' />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
