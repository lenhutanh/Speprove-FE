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
import { useAuth, usePermission } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import { useLogoutMutation } from '@/queries'
import route from '@/routes'
import { getInitials } from '@/utils'
import { CreditCard, LogOut, Shield, UserCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'

export default function AccountDropdown() {
  const common = useTranslations('common')
  const { mutate } = useLogoutMutation()
  const { user } = useAuth()
  const { canAccessAdmin } = usePermission()
  const pathname = usePathname()

  const displayName = user?.fullName || user?.email || ''

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className='cursor-pointer self-center'>
        <div className='flex items-center gap-2'>
          <Avatar className='size-9 cursor-pointer rounded-lg border shadow-xs'>
            <AvatarImage src={user?.avatarUrl} alt={displayName} />
            <AvatarFallback className='rounded-lg text-xs font-semibold'>
              {getInitials(displayName)}
            </AvatarFallback>
          </Avatar>
          <span className='hidden text-sm font-semibold lg:inline'>
            {displayName}
          </span>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        sideOffset={6}
        className='min-w-56 rounded-lg'
      >
        <DropdownMenuLabel className='p-0 font-normal'>
          <div className='flex items-center gap-2.5 px-2 py-1.5 text-left text-sm'>
            <Avatar className='size-8 rounded-lg border'>
              <AvatarImage src={user?.avatarUrl} alt={displayName} />
              <AvatarFallback className='rounded-lg text-xs font-semibold'>
                {getInitials(displayName)}
              </AvatarFallback>
            </Avatar>
            <div className='grid flex-1 text-left text-sm leading-tight'>
              <span className='truncate font-medium'>{displayName}</span>
              {user?.email && (
                <span className='text-muted-foreground truncate text-xs'>
                  {user.email}
                </span>
              )}
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={route.account} className='w-full cursor-pointer'>
              <UserCircle className='size-4' />
              <span>Tài khoản</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              href={`${route.payment}?returnUrl=${encodeURIComponent(pathname)}`}
              className='w-full cursor-pointer'
            >
              <CreditCard className='size-4' />
              <span>{common('recharge')}</span>
            </Link>
          </DropdownMenuItem>
          {canAccessAdmin && (
            <DropdownMenuItem asChild>
              <Link href={route.admin} className='w-full cursor-pointer'>
                <Shield className='size-4' />
                <span>Quản trị hệ thống</span>
              </Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant='destructive'
          onSelect={(e) => {
            e.preventDefault()
            mutate()
          }}
          className='cursor-pointer'
        >
          <LogOut className='size-4' />
          <span>{common('logout')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
