import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import WorkspaceGate from './workspace-gate'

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

const learner = { group: { permissions: [] } }
const staff = { group: { permissions: ['ACCOUNT:LIST'] } }

function openPage(pathname: string, user: unknown) {
  usePathname.mockReturnValue(pathname)
  useAuth.mockReturnValue({ user })
  render(<WorkspaceGate>page</WorkspaceGate>)
}

describe('WorkspaceGate', () => {
  beforeEach(() => vi.clearAllMocks())

  it.each([
    ['staff', '/', staff, '/admin'],
    ['staff', '/learning-path', staff, '/admin'],
    ['staff', '/forecast/quy-1-2026', staff, '/admin'],
    ['a learner', '/admin', learner, '/learning-path'],
    ['a learner', '/admin/payments', learner, '/learning-path'],
  ])('sends %s who opened %s back', (_, pathname, user, target) => {
    openPage(pathname, user)

    expect(screen.queryByText('page')).toBeNull()
    expect(navigate).toHaveBeenCalledWith(target, { replace: true })
  })

  it.each([
    ['staff', '/admin/payments', staff],
    ['a learner', '/forecast', learner],
    ['a learner without a group', '/account', { group: null }],
    ['a guest', '/admin', null],
    ['staff who is signing in', '/login', staff],
    ['staff who comes back from Google', '/auth/callback', staff],
  ])('leaves %s on %s', (_, pathname, user) => {
    openPage(pathname, user)

    expect(screen.getByText('page')).toBeInTheDocument()
    expect(navigate).not.toHaveBeenCalled()
  })
})
