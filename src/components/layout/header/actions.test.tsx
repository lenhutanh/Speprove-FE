import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import Actions from './actions'

const mockUseAuth = vi.fn()

vi.mock('@/hooks', () => ({
  useAuth: () => mockUseAuth(),
}))

vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
  usePathname: () => '/forecast',
}))

vi.mock('./theme-toggle', () => ({
  default: () => <button type='button'>theme</button>,
}))

vi.mock('@/components/layout/account-menu', () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}))

describe('Header Actions', () => {
  it('renders skeleton while auth state is loading', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isLoading: true })
    const { container } = render(<Actions />)
    expect(container.querySelector('[data-slot="skeleton"]')).toBeTruthy()
  })

  it('gives a guest the theme button, login with a way back, and sign-up', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isLoading: false })
    render(<Actions />)
    expect(screen.getByRole('button', { name: 'theme' })).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Đăng nhập' }).getAttribute('href'),
    ).toBe('/login?returnUrl=%2Fforecast')
    expect(
      screen.getByRole('link', { name: 'Tạo tài khoản' }).getAttribute('href'),
    ).toBe('/register')
  })

  it('gives a learner the credits, notifications and the account menu', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { balance: 1200 },
    })
    render(<Actions notifications={<span>bell</span>} />)
    expect(screen.getByRole('img', { name: '1.200 credit' })).toBeTruthy()
    expect(screen.getByText('bell')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Tài khoản' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'theme' })).toBeNull()
  })
})
