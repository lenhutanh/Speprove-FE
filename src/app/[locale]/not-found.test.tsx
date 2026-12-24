import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import LocaleNotFound from './not-found'

const useAuth = vi.fn()

vi.mock('@/hooks', () => ({ useAuth: () => useAuth() }))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})

describe('[AC4, AC7] LocaleNotFound', () => {
  it.each([
    { isAuthenticated: false, name: 'Về trang chủ', href: '/' },
    {
      isAuthenticated: true,
      name: 'Về lộ trình của mình',
      href: '/learning-path',
    },
  ])('leads back with "$name"', ({ isAuthenticated, name, href }) => {
    useAuth.mockReturnValue({ isAuthenticated })
    render(<LocaleNotFound />)

    expect(
      screen.getByRole('heading', { name: 'Đường này chưa mở' }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
  })
})
