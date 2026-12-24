import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { PermissionGuard } from './permission-guard'

const replace = vi.hoisted(() => vi.fn())
const auth = vi.hoisted(() => ({
  isAuthenticated: true,
  isLoading: false,
  user: undefined as unknown,
}))

vi.mock('@/hooks/use-auth', () => ({ default: () => auth }))
vi.mock('@/i18n/navigation', async () => {
  const { createElement } = await import('react')
  return {
    Link: ({ href, ...props }: { href: string }) =>
      createElement('a', { href, ...props }),
    useRouter: () => ({ replace }),
  }
})

const show = () =>
  render(
    <PermissionGuard permission='PAYMENT:LIST' fallback='Đang tải'>
      Giao dịch
    </PermissionGuard>,
  )

describe('PermissionGuard', () => {
  it('shows the page to a group with the permission', () => {
    auth.user = { group: { name: 'Kế toán', permissions: ['PAYMENT:LIST'] } }
    show()

    expect(screen.getByText('Giao dịch')).toBeInTheDocument()
  })

  it('says which group misses the permission instead of moving the person away', () => {
    auth.user = { group: { name: 'Biên tập', permissions: ['TOPIC:LIST'] } }
    show()

    expect(screen.queryByText('Giao dịch')).not.toBeInTheDocument()
    expect(screen.getByText(/thêm vào nhóm Biên tập/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Về dashboard' })).toHaveAttribute(
      'href',
      '/admin',
    )
    expect(replace).not.toHaveBeenCalled()
  })

  it('leaves a learner to WorkspaceGate', () => {
    auth.user = { group: { name: 'User', permissions: [] } }
    show()

    expect(screen.getByText('Đang tải')).toBeInTheDocument()
  })
})
