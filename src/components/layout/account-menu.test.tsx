import envConfig from '@/config/env'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AccountMenu from './account-menu'

const setTheme = vi.fn()
const logout = vi.fn()

vi.mock('@/queries', () => ({
  useLogoutMutation: () => ({ mutate: logout, isPending: false }),
}))
vi.mock('next-themes', () => ({
  useTheme: () => ({ resolvedTheme: 'light', setTheme }),
}))
vi.mock('@/i18n/navigation', () => ({
  Link: ({
    children,
    href,
    ...props
  }: {
    children: ReactNode
    href: string
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}))

async function openMenu() {
  render(
    <AccountMenu>
      <button type='button'>An</button>
    </AccountMenu>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'An' }))
}

describe('AccountMenu', () => {
  beforeEach(() => vi.clearAllMocks())

  it('links to the account page', async () => {
    await openMenu()
    expect(screen.getByRole('menuitem', { name: 'Tài khoản' })).toHaveAttribute(
      'href',
      '/account',
    )
  })

  it('shows the Android APK download item when configured', async () => {
    const previous = envConfig.NEXT_PUBLIC_ANDROID_APK_URL
    envConfig.NEXT_PUBLIC_ANDROID_APK_URL = 'https://example.com/Speprove.apk'
    try {
      await openMenu()
      expect(
        screen.getByRole('menuitem', { name: 'Tải bản Android (APK)' }),
      ).toHaveAttribute('href', 'https://example.com/Speprove.apk')
    } finally {
      envConfig.NEXT_PUBLIC_ANDROID_APK_URL = previous
    }
  })

  it('hides the Android APK download item when showAndroidApp is false', async () => {
    const previous = envConfig.NEXT_PUBLIC_ANDROID_APK_URL
    envConfig.NEXT_PUBLIC_ANDROID_APK_URL = 'https://example.com/Speprove.apk'
    try {
      render(
        <AccountMenu showAndroidApp={false}>
          <button type='button'>Admin</button>
        </AccountMenu>,
      )
      await userEvent.click(screen.getByRole('button', { name: 'Admin' }))
      expect(
        screen.queryByRole('menuitem', { name: 'Tải bản Android (APK)' }),
      ).not.toBeInTheDocument()
    } finally {
      envConfig.NEXT_PUBLIC_ANDROID_APK_URL = previous
    }
  })

  it('switches the theme without closing, and signs out', async () => {
    await openMenu()
    const theme = screen.getByRole('menuitemcheckbox', {
      name: 'Giao diện tối',
    })
    expect(theme.getAttribute('aria-checked')).toBe('false')
    await userEvent.click(theme)
    expect(setTheme).toHaveBeenCalledWith('dark')
    await userEvent.click(screen.getByRole('menuitem', { name: 'Đăng xuất' }))
    expect(logout).toHaveBeenCalledOnce()
  })
})
