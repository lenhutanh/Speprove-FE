import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import {
  mockAccountMeta,
  mockAdminAccounts,
  mockAdminGroups,
} from '@/testing/fixtures/account'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import type { ComponentProps } from 'react'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AccountListView } from './account-list-view'

const permissions = new Set<string>()
let urlParams: Record<string, string> = {}
const setQueryParams = vi.fn()

let isSuperAdmin = false

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user: { id: 'acc-me', isSuperAdmin } }),
  usePermission: () => ({
    permissions: [...permissions],
    can: (permission?: string | readonly string[]) =>
      !permission || permissions.has(String(permission)),
  }),
  useQueryParams: () => ({
    paramsObj: urlParams,
    setQueryParams,
    createQueryString: () => '',
  }),
}))
const push = vi.fn()

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push }),
  Link: (props: ComponentProps<'a'>) => <a {...props} />,
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Element.prototype.scrollIntoView = vi.fn()
  Element.prototype.hasPointerCapture = vi.fn()
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
})

const useAccounts = (
  data = mockAdminAccounts,
  onRequest?: (url: URL) => void,
) =>
  server.use(
    http.get('*/v1/account', ({ request }) => {
      onRequest?.(new URL(request.url))
      return HttpResponse.json({
        success: true,
        data,
        meta: mockAccountMeta,
      })
    }),
    http.get('*/v1/group', () =>
      HttpResponse.json({ success: true, data: mockAdminGroups }),
    ),
  )

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <AccountListView />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

const rowOf = (text: string) =>
  screen.getByRole('row', { name: new RegExp(text) })

async function openMenu(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) {
  await screen.findByText(name)
  await user.click(
    within(rowOf(name)).getByRole('button', { name: /Thao tác/ }),
  )
}

const menuLabels = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent)

describe('AccountListView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    permissions.clear()
    permissions.add(PERMISSION.ACCOUNT.UPDATE_STATUS)
    permissions.add(PERMISSION.ACCOUNT.ASSIGN_GROUP)
    permissions.add(PERMISSION.GROUP.LIST)
    urlParams = {}
    isSuperAdmin = false
  })

  it('lists each account with its group, status, credit and page position', async () => {
    useAccounts()
    renderView()

    expect(await screen.findByText('Nguyen An')).toBeInTheDocument()
    const learner = rowOf('Nguyen An')
    expect(within(learner).getAllByRole('cell')[0]).toHaveTextContent('1')
    expect(within(learner).getByText('an@example.com')).toBeInTheDocument()
    expect(within(learner).getByText('User')).toBeInTheDocument()
    expect(within(learner).getByText('Hoạt động')).toBeInTheDocument()
    expect(within(learner).getByText('120')).toBeInTheDocument()
    expect(within(rowOf('Tran Binh')).getByText('Đã khóa')).toBeInTheDocument()
  })

  it('shows skeleton rows while the list loads', async () => {
    let requested = false
    server.use(
      http.get('*/v1/account', () => {
        requested = true
        return new Promise(() => {})
      }),
    )
    const { container } = renderView()

    expect(
      container.querySelectorAll('[data-slot="skeleton"]').length,
    ).toBeGreaterThan(0)
    expect(screen.queryByText('Chưa có tài khoản nào')).toBeNull()
    await vi.waitFor(() => expect(requested).toBe(true))
  })

  it('shows the empty state, and the retry after an error', async () => {
    useAccounts([])
    const { unmount } = renderView()
    expect(await screen.findByText('Chưa có tài khoản nào')).toBeInTheDocument()
    unmount()

    useAccounts()
    server.use(
      http.get(
        '*/v1/account',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderView()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('Nguyen An')).toBeInTheDocument()
  })

  it('sends the search, the filters and the page that the address holds, and says so when nothing matches', async () => {
    urlParams = {
      search: 'an',
      status: 'LOCKED',
      groupId: 'grp-user',
      page: '2',
    }
    let url: URL | undefined
    useAccounts([], (requested) => (url = requested))
    renderView()

    expect(
      await screen.findByText('Không có tài khoản phù hợp'),
    ).toBeInTheDocument()
    expect(Object.fromEntries(url!.searchParams)).toEqual({
      search: 'an',
      status: 'LOCKED',
      groupId: 'grp-user',
      page: '2',
      limit: '12',
    })
  })

  it('offers lock and move on an active account, unlock and move on a locked one', async () => {
    const user = userEvent.setup()
    useAccounts()
    renderView()

    await openMenu(user, 'Nguyen An')
    expect(menuLabels()).toEqual(['Khóa tài khoản', 'Đổi nhóm'])
    await user.keyboard('{Escape}')

    await openMenu(user, 'Tran Binh')
    expect(menuLabels()).toEqual(['Mở khóa', 'Đổi nhóm'])
  })

  it('offers no menu on a member of Admin, unless the admin is a super admin', async () => {
    const user = userEvent.setup()
    useAccounts()
    const { unmount } = renderView()

    await screen.findByText('Pham Quan')
    expect(
      within(rowOf('Pham Quan')).queryByRole('button', { name: /Thao tác/ }),
    ).toBeNull()
    unmount()

    isSuperAdmin = true
    renderView()
    await openMenu(user, 'Pham Quan')
    expect(menuLabels()).toEqual(['Khóa tài khoản', 'Đổi nhóm'])
  })

  it('offers no menu on a super admin or on the own account', async () => {
    useAccounts()
    renderView()

    await screen.findByText('Super Admin')
    expect(
      within(rowOf('Super Admin')).queryByRole('button', { name: /Thao tác/ }),
    ).toBeNull()
    expect(
      within(rowOf('Le Minh')).queryByRole('button', { name: /Thao tác/ }),
    ).toBeNull()
  })

  it('opens the page of any account, the own one and a super admin included, with ACCOUNT:VIEW', async () => {
    const user = userEvent.setup()
    permissions.add(PERMISSION.ACCOUNT.VIEW)
    useAccounts()
    renderView()

    await openMenu(user, 'Super Admin')
    expect(screen.getByText('Super Admin')).toHaveAttribute(
      'href',
      '/admin/accounts/acc-root',
    )
    expect(menuLabels()).toEqual(['Xem chi tiết'])
    await user.click(screen.getByRole('menuitem', { name: 'Xem chi tiết' }))
    expect(push).toHaveBeenCalledWith('/admin/accounts/acc-root')
  })

  it('hides the action the admin has no permission for', async () => {
    const user = userEvent.setup()
    permissions.delete(PERMISSION.ACCOUNT.ASSIGN_GROUP)
    useAccounts()
    renderView()

    await openMenu(user, 'Nguyen An')
    expect(menuLabels()).toEqual(['Khóa tài khoản'])
  })

  it('hides the group filter and the move, and does not ask for the groups, without GROUP:LIST', async () => {
    const user = userEvent.setup()
    permissions.delete(PERMISSION.GROUP.LIST)
    let asked = false
    useAccounts()
    server.use(
      http.get('*/v1/group', () => {
        asked = true
        return HttpResponse.json({ success: false }, { status: 403 })
      }),
    )
    renderView()

    await openMenu(user, 'Nguyen An')
    expect(menuLabels()).toEqual(['Khóa tài khoản'])
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('combobox', { name: 'Nhóm' })).toBeNull()
    expect(asked).toBe(false)
  })

  it('shows no menu without any action permission', async () => {
    permissions.clear()
    useAccounts()
    renderView()

    await screen.findByText('Nguyen An')
    expect(screen.queryByRole('button', { name: /Thao tác/ })).toBeNull()
  })

  describe('lock and unlock', () => {
    it('sends nothing before the admin confirms, then locks and says so', async () => {
      const user = userEvent.setup()
      let body: unknown
      let sent = 0
      useAccounts()
      server.use(
        http.patch('*/v1/account/:id/status', async ({ request, params }) => {
          sent += 1
          body = { id: params.id, ...((await request.json()) as object) }
          return HttpResponse.json({ success: true, message: 'Đã khóa' })
        }),
      )
      renderView()

      await openMenu(user, 'Nguyen An')
      await user.click(screen.getByRole('menuitem', { name: 'Khóa tài khoản' }))
      expect(screen.getByText(/sẽ bị đăng xuất ngay/)).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Hủy' }))
      expect(sent).toBe(0)

      await openMenu(user, 'Nguyen An')
      await user.click(screen.getByRole('menuitem', { name: 'Khóa tài khoản' }))
      await user.click(screen.getByRole('button', { name: 'Khóa' }))

      await vi.waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith('Đã khóa'),
      )
      expect(body).toEqual({ id: 'acc-learner', status: 'LOCKED' })
    })

    it('unlocks a locked account', async () => {
      const user = userEvent.setup()
      let body: unknown
      useAccounts()
      server.use(
        http.patch('*/v1/account/:id/status', async ({ request }) => {
          body = await request.json()
          return HttpResponse.json({ success: true, message: 'Đã mở khóa' })
        }),
      )
      renderView()

      await openMenu(user, 'Tran Binh')
      await user.click(screen.getByRole('menuitem', { name: 'Mở khóa' }))
      await user.click(screen.getByRole('button', { name: 'Mở khóa' }))

      await vi.waitFor(() => expect(toast.success).toHaveBeenCalled())
      expect(body).toEqual({ status: 'ACTIVE' })
    })

    it('shows the server error and keeps the list when the lock fails', async () => {
      const user = userEvent.setup()
      useAccounts()
      server.use(
        http.patch('*/v1/account/:id/status', () =>
          HttpResponse.json(
            {
              success: false,
              message: 'Cannot change status of a super admin account',
            },
            { status: 403 },
          ),
        ),
      )
      renderView()

      await openMenu(user, 'Nguyen An')
      await user.click(screen.getByRole('menuitem', { name: 'Khóa tài khoản' }))
      await user.click(screen.getByRole('button', { name: 'Khóa' }))

      await vi.waitFor(() => expect(toast.error).toHaveBeenCalled())
      expect(screen.getByText('Nguyen An')).toBeInTheDocument()
    })
  })

  describe('move to another group', () => {
    it('keeps Save off until the group changes, then sends the group', async () => {
      permissions.add('ACCOUNT:LIST')
      const user = userEvent.setup()
      let body: unknown
      useAccounts()
      server.use(
        http.patch('*/v1/account/:id/group', async ({ request, params }) => {
          body = { id: params.id, ...((await request.json()) as object) }
          return HttpResponse.json({ success: true, message: 'Đã đổi nhóm' })
        }),
      )
      renderView()

      await openMenu(user, 'Nguyen An')
      await user.click(screen.getByRole('menuitem', { name: 'Đổi nhóm' }))
      const save = screen.getByRole('button', { name: 'Lưu thay đổi' })
      expect(save).toBeDisabled()

      await user.click(screen.getByRole('combobox', { name: 'Nhóm mới' }))
      await user.click(await screen.findByRole('option', { name: 'Support' }))
      expect(save).toBeEnabled()
      await user.click(save)

      await vi.waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith('Đã đổi nhóm'),
      )
      expect(body).toEqual({ id: 'acc-learner', groupId: 'grp-support' })
    })

    it('disables a group that holds a permission the admin lacks, unless super admin', async () => {
      const user = userEvent.setup()
      permissions.add('ACCOUNT:LIST')
      useAccounts()
      renderView()

      await openMenu(user, 'Nguyen An')
      await user.click(screen.getByRole('menuitem', { name: 'Đổi nhóm' }))
      await user.click(screen.getByRole('combobox', { name: 'Nhóm mới' }))

      expect(
        await screen.findByRole('option', { name: 'Admin' }),
      ).toHaveAttribute('aria-disabled', 'true')
      expect(
        screen.getByRole('option', { name: 'Support' }),
      ).not.toHaveAttribute('aria-disabled', 'true')
    })

    it('closes without sending anything on Huỷ', async () => {
      const user = userEvent.setup()
      let sent = false
      useAccounts()
      server.use(
        http.patch('*/v1/account/:id/group', () => {
          sent = true
          return HttpResponse.json({ success: true })
        }),
      )
      renderView()

      await openMenu(user, 'Nguyen An')
      await user.click(screen.getByRole('menuitem', { name: 'Đổi nhóm' }))
      await user.click(screen.getByRole('button', { name: 'Huỷ' }))

      await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(sent).toBe(false)
    })
  })
})
