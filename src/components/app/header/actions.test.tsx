import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Actions from './actions'

const mockUseAuth = vi.fn()

vi.mock('@/hooks', () => ({
  useAuth: () => mockUseAuth(),
}))

vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
  usePathname: () => '/forecast',
}))

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

vi.mock('./account-dropdown', () => ({
  default: () => <div data-testid='account-dropdown' />,
}))

describe('Header Actions', () => {
  it('renders skeleton while auth state is loading', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isLoading: true })
    const { container } = render(<Actions />)
    expect(container.querySelector('[data-slot="skeleton"]')).toBeTruthy()
  })

  it('renders login and register links with returnUrl when signed out', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isLoading: false })
    render(<Actions />)
    const loginLink = screen.getByRole('link', { name: 'login' })
    expect(loginLink.getAttribute('href')).toBe('/login?returnUrl=%2Fforecast')
    expect(
      screen.getByRole('link', { name: 'sign_up' }).getAttribute('href'),
    ).toBe('/register')
  })

  it('renders account dropdown when authenticated', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isLoading: false })
    render(<Actions />)
    expect(screen.getByTestId('account-dropdown')).toBeTruthy()
  })
})
