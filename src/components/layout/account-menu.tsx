'use client'

import { AndroidIcon } from '@/components/shared/android-icon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import envConfig from '@/config/env'
import { Link } from '@/i18n/navigation'
import { useLogoutMutation } from '@/queries'
import route from '@/routes'
import { cn } from 'cn'
import { LogOut, Moon, UserRound } from 'lucide-react'
import { useTheme } from 'next-themes'
import type { ComponentProps, ReactNode } from 'react'

interface AccountMenuProps extends Pick<
  ComponentProps<typeof DropdownMenuContent>,
  'side' | 'align' | 'className'
> {
  /** The button that opens the menu */
  children: ReactNode
  /** The account page of this side of the app */
  accountLink?: { href: string; label: string }
  showAndroidApp?: boolean
}

export default function AccountMenu({
  children,
  accountLink = { href: route.account, label: 'Tài khoản' },
  showAndroidApp = true,
  className,
  ...position
}: AccountMenuProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const { mutate: logout, isPending } = useLogoutMutation()
  const isDark = resolvedTheme === 'dark'
  const androidApkUrl = showAndroidApp
    ? envConfig.NEXT_PUBLIC_ANDROID_APK_URL
    : undefined

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent
        className={cn('min-w-58 rounded-xl p-1.5', className)}
        {...position}
      >
        <DropdownMenuItem asChild size='touch'>
          <Link href={accountLink.href}>
            <UserRound />
            {accountLink.label}
          </Link>
        </DropdownMenuItem>
        {androidApkUrl && (
          <DropdownMenuItem asChild size='touch'>
            <a href={androidApkUrl} rel='noopener noreferrer'>
              <AndroidIcon />
              Tải bản Android (APK)
            </a>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          role='menuitemcheckbox'
          aria-checked={isDark}
          onSelect={(event) => {
            event.preventDefault()
            setTheme(isDark ? 'light' : 'dark')
          }}
          size='touch'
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
          size='touch'
        >
          <LogOut />
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
