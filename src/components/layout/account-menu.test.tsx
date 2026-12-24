import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AccountMenu from './account-menu'

const usePermission = vi.fn()
const setTheme = vi.fn()
const logout = vi.fn()

vi.mock('@/hooks', () => ({ usePermission: () => usePermission() }))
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
  beforeEach(() => {
    vi.clearAllMocks()
    usePermission.mockReturnValue({ canAccessAdmin: false })
  })

  it('links to the admin pages only with an admin permission', async () => {
    await openMenu()
    expect(screen.getByRole('menuitem', { name: 'Tài khoản' })).toBeTruthy()
    expect(
      screen.queryByRole('menuitem', { name: 'Trang quản trị' }),
    ).toBeNull()
  })

  it('shows the admin link to staff', async () => {
    usePermission.mockReturnValue({ canAccessAdmin: true })
    await openMenu()
    expect(
      screen.getByRole('menuitem', { name: 'Trang quản trị' }),
    ).toBeTruthy()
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
