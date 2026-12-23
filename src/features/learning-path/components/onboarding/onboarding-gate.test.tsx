import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import OnboardingGate from './onboarding-gate'

const navigate = vi.fn()
const useAuth = vi.fn()
const usePathname = vi.fn()

vi.mock('@/hooks', () => ({
  useAuth: () => useAuth(),
  useNavigate: () => navigate,
}))
vi.mock('@/i18n/navigation', () => ({ usePathname: () => usePathname() }))
vi.mock('@/components/shared/loading', () => ({
  FullPageLoading: () => <p>loading</p>,
}))

const learner = { onboardedAt: null, group: { permissions: [] } }

function openPage(pathname: string, user: unknown) {
  window.history.replaceState({}, '', pathname)
  usePathname.mockReturnValue(pathname.split('?')[0])
  useAuth.mockReturnValue({ user })
  render(<OnboardingGate>page</OnboardingGate>)
}

describe('OnboardingGate', () => {
  beforeEach(() => vi.clearAllMocks())

  it('[AC2] opens the survey before any other page and remembers that page', () => {
    openPage('/forecast?year=2026', learner)

    expect(screen.queryByText('page')).toBeNull()
    expect(navigate).toHaveBeenCalledWith(
      `/onboarding?returnUrl=${encodeURIComponent('/forecast?year=2026')}`,
      { replace: true },
    )
  })

  it.each(['/onboarding', '/payment', '/login', '/verify-otp'])(
    '[AC2] does not block %s',
    (pathname) => {
      openPage(pathname, learner)

      expect(screen.getByText('page')).toBeInTheDocument()
      expect(navigate).not.toHaveBeenCalled()
    },
  )

  it.each([
    ['a guest', null],
    [
      'a learner who answered it',
      { ...learner, onboardedAt: '2026-12-24T00:00:00.000Z' },
    ],
    [
      'an account with an admin permission',
      { ...learner, group: { permissions: ['ACCOUNT:LIST'] } },
    ],
    ['a profile from a server without the survey', { group: learner.group }],
  ])('[AC2] never shows it to %s', (_, user) => {
    openPage('/forecast', user)

    expect(screen.getByText('page')).toBeInTheDocument()
    expect(navigate).not.toHaveBeenCalled()
  })
})
