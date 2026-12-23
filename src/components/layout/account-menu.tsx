'use client'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { usePermission } from '@/hooks'
import { Link } from '@/i18n/navigation'
import { useLogoutMutation } from '@/queries'
import route from '@/routes'
import { cn } from 'cn'
import { LogOut, Moon, ShieldCheck, UserRound } from 'lucide-react'
import { useTheme } from 'next-themes'
import type { ComponentProps, ReactNode } from 'react'

const ITEM_CLASS = 'min-h-11 cursor-pointer gap-2.5 rounded-lg px-3 text-[15px]'

interface AccountMenuProps extends Pick<
  ComponentProps<typeof DropdownMenuContent>,
  'side' | 'align' | 'className'
> {
  /** The button that opens the menu */
  children: ReactNode
}

export default function AccountMenu({
  children,
  className,
  ...position
}: AccountMenuProps) {
  const { canAccessAdmin } = usePermission()
  const { resolvedTheme, setTheme } = useTheme()
  const { mutate: logout, isPending } = useLogoutMutation()
  const isDark = resolvedTheme === 'dark'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent
        className={cn('min-w-58 rounded-xl p-1.5', className)}
        {...position}
      >
        <DropdownMenuItem asChild className={ITEM_CLASS}>
          <Link href={route.account}>
            <UserRound />
            Tài khoản
          </Link>
        </DropdownMenuItem>
        {canAccessAdmin && (
          <DropdownMenuItem asChild className={ITEM_CLASS}>
            <Link href={route.admin}>
              <ShieldCheck />
              Trang quản trị
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          role='menuitemcheckbox'
          aria-checked={isDark}
          onSelect={(event) => {
            event.preventDefault()
            setTheme(isDark ? 'light' : 'dark')
          }}
          className={ITEM_CLASS}
        >
          <Moon />
          Giao diện tối
          <Switch
            checked={isDark}
            aria-hidden
            tabIndex={-1}
            className='pointer-events-none ml-auto'
          />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant='destructive'
          disabled={isPending}
          onSelect={() => logout()}
          className={ITEM_CLASS}
        >
          <LogOut />
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
