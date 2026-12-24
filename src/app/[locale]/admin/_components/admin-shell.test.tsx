import { PERMISSION } from '@/constants/permission'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminShell } from './admin-shell'

const auth = vi.hoisted(() => ({
  user: {} as Record<string, unknown>,
  items: [] as Record<string, unknown>[],
}))

vi.mock('@/hooks/use-auth', () => ({
  default: () => ({
    user: auth.user,
    isAuthenticated: true,
    isLoading: false,
  }),
}))
vi.mock('@/i18n/navigation', async () => {
  const { createElement } = await import('react')
  return {
    Link: ({ href, ...props }: { href: string }) =>
      createElement('a', { href, ...props }),
    useRouter: () => ({ replace: vi.fn() }),
    usePathname: () => '/admin/topics',
  }
})
vi.mock('@/queries', () => ({
  useLogoutMutation: () => ({ mutate: vi.fn(), isPending: false }),
}))
vi.mock('@/features/analytics/hooks/use-attention-items', () => ({
  useAttentionItems: () => ({ items: auth.items }),
}))

const signIn = (...permissions: string[]) => {
  auth.user = {
    fullName: 'Quản trị viên',
    group: { name: 'Biên tập nội dung', permissions },
  }
}

const sidebar = () => within(screen.getByRole('complementary'))

describe('AdminShell', () => {
  beforeEach(() => {
    signIn(PERMISSION.TOPIC.LIST)
    auth.items = []
  })

  it('lists only the pages the group may open, and marks the open one', () => {
    render(<AdminShell>Nội dung trang</AdminShell>)

    expect(sidebar().getByRole('link', { name: 'Chủ đề' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(
      sidebar().getByRole('link', { name: 'Dashboard' }),
    ).not.toHaveAttribute('aria-current')
    expect(
      sidebar().queryByRole('link', { name: 'Giao dịch' }),
    ).not.toBeInTheDocument()
    expect(sidebar().queryByText('Tài chính')).not.toBeInTheDocument()
    expect(screen.getByText('Nội dung trang')).toBeInTheDocument()
  })

  it('opens the menu of the account with the admin profile', async () => {
    render(<AdminShell>Trang</AdminShell>)

    await userEvent.click(
      sidebar().getByRole('button', { name: /Biên tập nội dung/ }),
    )

    expect(screen.getByRole('menuitem', { name: 'Hồ sơ' })).toHaveAttribute(
      'href',
      '/admin/account',
    )
    expect(
      screen.getByRole('menuitem', { name: 'Đăng xuất' }),
    ).toBeInTheDocument()
  })

  it('shows what waits in the bell, with a link when there is something to do', async () => {
    auth.items = [
      { id: 'payment', title: '2 giao dịch', note: 'Chờ lâu', href: '/pay' },
      { id: 'attempt', title: '4 lượt chấm', note: 'Đã hoàn' },
    ]
    render(<AdminShell>Trang</AdminShell>)

    await userEvent.click(
      sidebar().getByRole('button', { name: 'Việc cần xem, 2 việc' }),
    )

    expect(screen.getByRole('link', { name: /2 giao dịch/ })).toHaveAttribute(
      'href',
      '/pay',
    )
    expect(screen.getByText('4 lượt chấm').closest('a')).toBeNull()
  })

  it('says so when nothing waits', async () => {
    render(<AdminShell>Trang</AdminShell>)

    await userEvent.click(
      sidebar().getByRole('button', { name: /không có việc nào/ }),
    )

    expect(
      screen.getByText('Không có việc nào đang chờ bạn.'),
    ).toBeInTheDocument()
  })

  it('names the open page on a phone and opens the menu under it', async () => {
    render(<AdminShell>Trang</AdminShell>)
    const opener = screen.getByRole('button', { name: 'Chủ đề' })
    expect(screen.getAllByRole('navigation')).toHaveLength(1)

    await userEvent.click(opener)

    expect(screen.getAllByRole('navigation')).toHaveLength(2)
  })
})
