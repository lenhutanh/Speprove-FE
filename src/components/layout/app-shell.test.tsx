import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AppShell from './app-shell'

const useAuth = vi.fn()

vi.mock('@/hooks', () => ({ useAuth: () => useAuth() }))
vi.mock('@/hooks/use-mobile', () => ({
  useIsMobile: () => false,
  default: () => false,
}))
vi.mock('@/components/layout/header', () => ({
  Header: () => <header>header</header>,
}))
vi.mock('@/components/layout/learner-sidebar', () => ({
  default: () => <aside>sidebar</aside>,
}))
vi.mock('@/components/layout/bottom-nav', () => ({
  default: ({ isMember }: { isMember: boolean }) => (
    <nav>{isMember ? 'member bar' : 'guest bar'}</nav>
  ),
}))

const renderShell = (hasSession: boolean) =>
  render(
    <AppShell hasSession={hasSession} notifications={null}>
      page
    </AppShell>,
  )

describe('AppShell', () => {
  beforeEach(() => vi.clearAllMocks())

  it.each([
    [true, true, false, true],
    [false, true, false, false],
    [true, false, false, false],
    [false, false, true, true],
  ])(
    'session cookie %s, loading %s, signed in %s: learner frame %s',
    (hasSession, isLoading, isAuthenticated, isMember) => {
      useAuth.mockReturnValue({ isLoading, isAuthenticated })
      renderShell(hasSession)
      expect(Boolean(screen.queryByText('sidebar'))).toBe(isMember)
      expect(
        screen.getByText(isMember ? 'member bar' : 'guest bar'),
      ).toBeTruthy()
      expect(screen.getByRole('main').textContent).toBe('page')
    },
  )
})
