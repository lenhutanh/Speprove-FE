import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import { mockAdminGroups, mockPermissions } from '@/testing/fixtures/account'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { GroupListView } from './group-list-view'

const permissions = new Set<string>()

let isSuperAdmin = true

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user: { id: 'acc-me', isSuperAdmin } }),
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

const useCatalog = (data = mockAdminGroups) =>
  server.use(
    http.get('*/v1/group', () => HttpResponse.json({ success: true, data })),
    http.get('*/v1/permission', () =>
      HttpResponse.json({ success: true, data: mockPermissions }),
    ),
  )

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <GroupListView />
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

const menu = () =>
  screen.getAllByRole('menuitem').map((item) => ({
    label: item.textContent,
    disabled: item.getAttribute('aria-disabled') === 'true',
  }))

describe('GroupListView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    isSuperAdmin = true
    permissions.clear()
    Object.values(PERMISSION.GROUP).forEach((p) => permissions.add(p))
  })

  it('lists each group with its permission count, members and the system mark', async () => {
    useCatalog()
    renderView()

    expect(await screen.findByText('Support')).toBeInTheDocument()
    const admin = rowOf('Admin')
    expect(within(admin).getByText('Hệ thống')).toBeInTheDocument()
    const cells = (row: HTMLElement) =>
      within(row)
        .getAllByRole('cell')
        .map((cell) => cell.textContent)
    expect(cells(admin).slice(2, 4)).toEqual(['2', '2'])
    const editor = rowOf('Editor')
    expect(within(editor).getByText('Tùy chỉnh')).toBeInTheDocument()
    expect(cells(editor).slice(2, 4)).toEqual(['0', '3'])
  })

  it('shows the empty state and the retry on error', async () => {
    useCatalog([])
    const { unmount } = renderView()
    expect(await screen.findByText('Chưa có nhóm nào')).toBeInTheDocument()
    unmount()

    useCatalog()
    server.use(
      http.get(
        '*/v1/group',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderView()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('Support')).toBeInTheDocument()
  })

  it('hides the add button without CREATE and the menu without UPDATE and DELETE', async () => {
    permissions.clear()
    useCatalog()
    renderView()

    await screen.findByText('Support')
    expect(screen.queryByRole('button', { name: /Thêm nhóm/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Thao tác/ })).toBeNull()
  })

  it('offers no delete on a system group, a disabled one while it has members, an enabled one when empty', async () => {
    const user = userEvent.setup()
    useCatalog()
    renderView()

    await openMenu(user, 'Admin')
    expect(menu()).toEqual([{ label: 'Chỉnh sửa', disabled: false }])
    await user.keyboard('{Escape}')

    await openMenu(user, 'Editor')
    expect(menu()).toEqual([
      { label: 'Chỉnh sửa', disabled: false },
      { label: 'Xóa nhóm (còn 3 tài khoản)', disabled: true },
    ])
    await user.keyboard('{Escape}')

    await openMenu(user, 'Support')
    expect(menu()).toEqual([
      { label: 'Chỉnh sửa', disabled: false },
      { label: 'Xóa nhóm', disabled: false },
    ])
  })

  it('deletes an empty group after the admin confirms', async () => {
    const user = userEvent.setup()
    let deleted: string | readonly string[] | undefined
    useCatalog()
    server.use(
      http.delete('*/v1/group/:id', ({ params }) => {
        deleted = params.id
        return HttpResponse.json({ success: true, message: 'Đã xóa nhóm' })
      }),
    )
    renderView()

    await openMenu(user, 'Support')
    await user.click(screen.getByRole('menuitem', { name: 'Xóa nhóm' }))
    await user.click(screen.getByRole('button', { name: 'Xóa' }))

    await vi.waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        expect.stringMatching(/^Đã xóa nhóm ./),
      ),
    )
    expect(deleted).toBe('grp-support')
  })

  describe('form', () => {
    it('creates a group with the permissions that are ticked, a group header ticks all of its own', async () => {
      const user = userEvent.setup()
      let body: unknown
      useCatalog()
      server.use(
        http.post('*/v1/group', async ({ request }) => {
          body = await request.json()
          return HttpResponse.json({ success: true, data: mockAdminGroups[2] })
        }),
      )
      renderView()

      await user.click(await screen.findByRole('button', { name: /Thêm nhóm/ }))
      await user.type(screen.getByLabelText(/Tên nhóm/), 'Moderator')
      await user.click(await screen.findByLabelText('Quản lý tài khoản'))
      await user.click(screen.getByLabelText('Danh sách chủ đề'))
      await user.click(screen.getByRole('button', { name: 'Thêm nhóm' }))

      await vi.waitFor(() => expect(toast.success).toHaveBeenCalled())
      expect(body).toEqual({
        name: 'Moderator',
        description: '',
        permissionIds: expect.arrayContaining([
          'perm-account-list',
          'perm-account-view',
          'perm-topic-list',
        ]),
      })
      expect((body as { permissionIds: string[] }).permissionIds).toHaveLength(
        3,
      )
    })

    it('marks a group header as partly ticked and unticks everything with one click', async () => {
      const user = userEvent.setup()
      useCatalog()
      renderView()

      await openMenu(user, 'Support')
      await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))

      const header = await screen.findByLabelText('Quản lý tài khoản')
      expect(header).toHaveAttribute('data-state', 'indeterminate')
      await user.click(header)
      expect(header).toHaveAttribute('data-state', 'checked')
      await user.click(header)
      expect(header).toHaveAttribute('data-state', 'unchecked')
    })

    it('keeps Save off until something changes and sends the whole form', async () => {
      const user = userEvent.setup()
      let body: unknown
      useCatalog()
      server.use(
        http.put('*/v1/group/:id', async ({ request }) => {
          body = await request.json()
          return HttpResponse.json({ success: true, message: 'Đã cập nhật' })
        }),
      )
      renderView()

      await openMenu(user, 'Support')
      await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))
      const save = await screen.findByRole('button', { name: 'Lưu thay đổi' })
      expect(save).toBeDisabled()

      await user.click(await screen.findByLabelText('Chi tiết tài khoản'))
      expect(save).toBeEnabled()
      await user.click(save)

      await vi.waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith('Đã cập nhật'),
      )
      expect(body).toEqual({
        name: 'Support',
        description: 'Hỗ trợ học viên',
        permissionIds: ['perm-account-list', 'perm-account-view'],
      })
    })

    it('shows every box of Admin ticked and disabled', async () => {
      const user = userEvent.setup()
      useCatalog()
      renderView()

      await openMenu(user, 'Admin')
      await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))

      expect(await screen.findByLabelText('Chi tiết tài khoản')).toBeDisabled()
      expect(screen.getByLabelText('Danh sách chủ đề')).toBeDisabled()
      expect(screen.getByText(/luôn có đủ quyền/)).toBeInTheDocument()
    })

    it('disables a permission the admin lacks and lets it keep one the group has', async () => {
      const user = userEvent.setup()
      isSuperAdmin = false
      permissions.add('ACCOUNT:VIEW')
      useCatalog()
      renderView()

      await openMenu(user, 'Support')
      await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))

      expect(await screen.findByLabelText('Chi tiết tài khoản')).toBeEnabled()
      expect(screen.getByLabelText('Danh sách tài khoản')).toBeEnabled()
      expect(screen.getByLabelText('Danh sách chủ đề')).toBeDisabled()
      expect(screen.getByLabelText('Quản lý chủ đề')).toBeDisabled()
    })

    it('locks the name of a system group and does not send it', async () => {
      const user = userEvent.setup()
      let body: unknown
      useCatalog()
      server.use(
        http.put('*/v1/group/:id', async ({ request }) => {
          body = await request.json()
          return HttpResponse.json({ success: true, message: 'Đã cập nhật' })
        }),
      )
      renderView()

      await openMenu(user, 'Admin')
      await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))
      expect(await screen.findByLabelText(/Tên nhóm/)).toBeDisabled()

      await user.type(screen.getByLabelText('Mô tả'), ' mới')
      await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

      await vi.waitFor(() => expect(toast.success).toHaveBeenCalled())
      expect(body).not.toHaveProperty('name')
      expect(body).toMatchObject({
        description: 'Quản trị viên hệ thống mới',
      })
    })

    it('shows the name error from the server on the field', async () => {
      const user = userEvent.setup()
      useCatalog()
      server.use(
        http.post('*/v1/group', () =>
          HttpResponse.json(
            {
              success: false,
              message: 'Group already exists',
              errors: { name: 'Tên nhóm đã tồn tại' },
            },
            { status: 409 },
          ),
        ),
      )
      renderView()

      await user.click(await screen.findByRole('button', { name: /Thêm nhóm/ }))
      await user.type(screen.getByLabelText(/Tên nhóm/), 'Support')
      await user.click(screen.getByRole('button', { name: 'Thêm nhóm' }))

      expect(await screen.findByText('Tên nhóm đã tồn tại')).toBeInTheDocument()
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    it('refuses a name that is too short before it sends anything', async () => {
      const user = userEvent.setup()
      let sent = false
      useCatalog()
      server.use(
        http.post('*/v1/group', () => {
          sent = true
          return HttpResponse.json({ success: true, data: {} })
        }),
      )
      renderView()

      await user.click(await screen.findByRole('button', { name: /Thêm nhóm/ }))
      await user.type(screen.getByLabelText(/Tên nhóm/), 'ab')
      await user.click(screen.getByRole('button', { name: 'Thêm nhóm' }))

      expect(
        await screen.findByText('Tên nhóm tối thiểu 3 ký tự'),
      ).toBeInTheDocument()
      expect(sent).toBe(false)
    })
  })
})
