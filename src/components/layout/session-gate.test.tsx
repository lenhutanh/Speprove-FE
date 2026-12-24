import { emitSessionExpired } from '@/lib/auth-events'
import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SessionGate from './session-gate'

const useAuth = vi.fn()
const usePathname = vi.fn()

vi.mock('@/hooks', () => ({ useAuth: () => useAuth() }))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return { ...mockNavigation, usePathname: () => usePathname() }
})

const signedIn = { isAuthenticated: true, isLoading: false }
const signedOut = { isAuthenticated: false, isLoading: false }
const renderGate = () => (
  <SessionGate>
    <p>Lịch sử của mình</p>
  </SessionGate>
)

function openThenExpire(pathname: string) {
  usePathname.mockReturnValue(pathname)
  useAuth.mockReturnValue(signedIn)
  const view = render(renderGate())
  act(emitSessionExpired)
  useAuth.mockReturnValue(signedOut)
  view.rerender(renderGate())
  return view
}

describe('SessionGate', () => {
  beforeEach(() => window.history.replaceState(null, '', '/account?tab=credit'))
  afterEach(() => {
    vi.restoreAllMocks()
    window.history.replaceState(null, '', '/')
  })

  it('asks for a new sign-in that comes back to the same page', () => {
    openThenExpire('/account')

    expect(
      screen.getByRole('heading', { name: 'Bạn đăng nhập lại giúp mình' }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Đăng nhập' })).toHaveAttribute(
      'href',
      `/login?returnUrl=${encodeURIComponent('/account?tab=credit')}`,
    )
    expect(screen.queryByText('Lịch sử của mình')).not.toBeInTheDocument()
  })

  it('leaves a page that guests may open as it is', () => {
    openThenExpire('/forecast')

    expect(screen.getByText('Lịch sử của mình')).toBeVisible()
  })

  it('does not blame the session when the network is gone', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    openThenExpire('/account')

    expect(
      screen.queryByRole('heading', { name: 'Bạn đăng nhập lại giúp mình' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Lịch sử của mình')).not.toBeInTheDocument()
  })

  it('forgets the old session after a new sign-in, so signing out shows no notice', () => {
    const { rerender } = openThenExpire('/account')
    useAuth.mockReturnValue(signedIn)
    rerender(renderGate())
    useAuth.mockReturnValue(signedOut)
    rerender(renderGate())

    expect(screen.getByText('Lịch sử của mình')).toBeVisible()
  })
})
