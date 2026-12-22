import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import { mockPermissionGroups } from '@/testing/fixtures/account'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { PermissionListView } from './permission-list-view'

const permissions = new Set<string>()

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user: { id: 'acc-me', isSuperAdmin: true } }),
  usePermission: () => ({
    permissions: [...permissions],
    can: (permission?: string | readonly string[]) =>
      !permission || permissions.has(String(permission)),
  }),
  useQueryParams: () => ({ createQueryString: () => '' }),
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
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

const useCatalog = () =>
  server.use(
    http.get('*/v1/permission-group', () =>
      HttpResponse.json({ success: true, data: mockPermissionGroups }),
    ),
  )

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <PermissionListView />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

const rowOf = (name: string) =>
  screen.getByRole('row', { name: new RegExp(name) })

async function openMenu(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) {
  await screen.findByText(name)
  await user.click(
    within(rowOf(name)).getByRole('button', { name: /Thao tác/ }),
  )
}

describe('PermissionListView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    permissions.clear()
    ;[
      ...Object.values(PERMISSION.PERMISSION),
      ...Object.values(PERMISSION.PERMISSION_GROUP),
    ].forEach((code) => permissions.add(code))
    useCatalog()
  })

  it('shows the groups and the permissions of the first one', async () => {
    renderView()

    expect(await screen.findByText('Báo cáo')).toBeInTheDocument()
    expect(screen.getByText('ACCOUNT:LIST')).toBeInTheDocument()
    expect(screen.queryByText('REPORT:VIEW')).not.toBeInTheDocument()
  })

  it('shows the permissions of the group that is clicked', async () => {
    const user = userEvent.setup()
    renderView()

    await user.click(await screen.findByText('Báo cáo'))

    expect(screen.getByText('REPORT:VIEW')).toBeInTheDocument()
    expect(screen.queryByText('ACCOUNT:LIST')).not.toBeInTheDocument()
  })

  it('lets a permission in use be edited but not its code, and disables its delete', async () => {
    const user = userEvent.setup()
    let body: unknown
    server.use(
      http.put('*/v1/permission/perm-account-list', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, message: 'ok', data: {} })
      }),
    )
    renderView()

    await openMenu(user, 'ACCOUNT:LIST')
    expect(
      screen.getByRole('menuitem', { name: 'Xóa quyền (đang dùng)' }),
    ).toHaveAttribute('aria-disabled', 'true')
    await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))
    expect(await screen.findByLabelText(/Mã quyền/)).toBeDisabled()
    await user.type(screen.getByLabelText(/Tên quyền/), ' mới')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(body).toEqual({
        name: 'Danh sách tài khoản mới',
        description: 'List all accounts',
        permissionGroupId: 'pg-account',
      }),
    )
  })

  it('changes the code of a permission that is not in use', async () => {
    const user = userEvent.setup()
    let body: unknown
    server.use(
      http.put('*/v1/permission/perm-report-view', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, message: 'ok', data: {} })
      }),
    )
    renderView()

    await user.click(await screen.findByText('Báo cáo'))
    await openMenu(user, 'REPORT:VIEW')
    await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))
    const code = await screen.findByLabelText(/Mã quyền/)
    await user.clear(code)
    await user.type(code, 'REPORT:READ')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() => expect(body).toMatchObject({ code: 'REPORT:READ' }))
  })

  it('disables the delete of a group that still has permissions', async () => {
    const user = userEvent.setup()
    renderView()
    await openMenu(user, 'Báo cáo')

    expect(
      screen.getByRole('menuitem', { name: /Xóa nhóm \(còn 1 quyền\)/ }),
    ).toHaveAttribute('aria-disabled', 'true')
  })

  it('deletes an empty group after a confirm', async () => {
    const user = userEvent.setup()
    const remove = vi.fn(() =>
      HttpResponse.json({ success: true, message: 'ok', data: null }),
    )
    server.use(http.delete('*/v1/permission-group/pg-empty', remove))
    renderView()

    await openMenu(user, 'Trống')
    await user.click(screen.getByRole('menuitem', { name: 'Xóa nhóm' }))
    await user.click(await screen.findByRole('button', { name: 'Xóa' }))

    await waitFor(() => expect(remove).toHaveBeenCalled())
  })

  it('creates a permission in the selected group', async () => {
    const user = userEvent.setup()
    let body: unknown
    server.use(
      http.post('*/v1/permission', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json(
          { success: true, message: 'ok', data: {} },
          { status: 201 },
        )
      }),
    )
    renderView()

    await user.click(await screen.findByText('Báo cáo'))
    await user.click(screen.getByRole('button', { name: /Thêm quyền/ }))
    await user.type(await screen.findByLabelText(/Mã quyền/), 'REPORT:EXPORT')
    await user.type(screen.getByLabelText(/Tên quyền/), 'Xuất báo cáo')
    await user.click(screen.getByRole('button', { name: 'Thêm quyền' }))

    await waitFor(() =>
      expect(body).toEqual({
        code: 'REPORT:EXPORT',
        name: 'Xuất báo cáo',
        description: '',
        permissionGroupId: 'pg-report',
      }),
    )
  })

  it('tells how many groups lost a deleted permission', async () => {
    const user = userEvent.setup()
    server.use(
      http.delete('*/v1/permission/perm-report-view', () =>
        HttpResponse.json({
          success: true,
          data: { removedFromGroups: 2 },
        }),
      ),
    )
    renderView()

    await user.click(await screen.findByText('Báo cáo'))
    await openMenu(user, 'REPORT:VIEW')
    await user.click(screen.getByRole('menuitem', { name: 'Xóa quyền' }))
    expect(
      await screen.findByText(/gỡ khỏi 2 nhóm đang giữ nó/),
    ).toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: 'Xóa' }))

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        'Đã xóa quyền, gỡ khỏi 2 nhóm',
      ),
    )
  })

  it('shows an error with a retry button', async () => {
    server.use(
      http.get('*/v1/permission-group', () =>
        HttpResponse.json({ success: false }, { status: 500 }),
      ),
    )
    renderView()

    expect(
      await screen.findByText('Không tải được danh sách quyền'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument()
  })
})
