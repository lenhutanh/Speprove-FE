import { PERMISSION } from '@/constants/permission'
import { mockNotification } from '@/testing/fixtures/notification'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminShell } from './admin-shell'

const auth = vi.hoisted(() => ({ user: {} as Record<string, unknown> }))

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
    server.use(
      http.get('*/v1/notification/unread-count', () =>
        HttpResponse.json({ success: true, data: { count: 1 } }),
      ),
      http.get('*/v1/notification', () =>
        HttpResponse.json({ success: true, data: [mockNotification] }),
      ),
    )
  })

  it('lists only the pages the group may open, and marks the open one', () => {
    renderScreen(<AdminShell>Nội dung trang</AdminShell>)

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
    renderScreen(<AdminShell>Trang</AdminShell>)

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

  it('has the bell of the notifications, which leads to the admin list', async () => {
    renderScreen(<AdminShell>Trang</AdminShell>)

    await userEvent.click(
      await sidebar().findByRole('button', { name: 'Thông báo, 1 chưa đọc' }),
    )

    expect(await screen.findByText(mockNotification.title)).toBeInTheDocument()
    expect(
      screen.getByRole('menuitem', { name: 'Xem tất cả' }),
    ).toHaveAttribute('href', '/admin/notifications')
  })

  it('names the open page on a phone and opens the menu under it', async () => {
    renderScreen(<AdminShell>Trang</AdminShell>)
    const opener = screen.getByRole('button', { name: 'Chủ đề' })
    expect(screen.getAllByRole('navigation')).toHaveLength(1)

    await userEvent.click(opener)

    expect(screen.getAllByRole('navigation')).toHaveLength(2)
  })
})
