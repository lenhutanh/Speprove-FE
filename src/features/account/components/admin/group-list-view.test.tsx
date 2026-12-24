import { PERMISSION } from '@/constants/permission'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockAdminGroups } from '@/testing/fixtures/account'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { GroupListView } from './group-list-view'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(stubPointerApis)

const openMenu = async (name: string) =>
  userEvent.click(
    await screen.findByRole('button', { name: `Tùy chọn của nhóm ${name}` }),
  )

const menu = () =>
  screen
    .getAllByRole('menuitem')
    .map((item) => [
      item.textContent,
      item.getAttribute('aria-disabled') !== 'true',
    ])

beforeEach(() => {
  openAdminPage(Object.values(PERMISSION.GROUP))
  server.use(
    http.get('*/v1/group', () =>
      HttpResponse.json({ success: true, data: mockAdminGroups }),
    ),
  )
})

it('lists the groups with their permissions and members', async () => {
  renderScreen(<GroupListView />)

  const cells = async (name: string) =>
    within(await screen.findByRole('row', { name: new RegExp(name) }))
      .getAllByRole('cell')
      .map((cell) => cell.textContent)
  expect((await cells('Quản trị viên')).slice(0, 3)).toEqual([
    'Toàn quyền, không sửa được',
    'Tất cả',
    '2',
  ])
  expect((await cells('Support')).slice(0, 3)).toEqual([
    'Hỗ trợ học viên',
    '1',
    '0',
  ])
})

it('opens a group from its name, except Admin, which nobody changes', async () => {
  renderScreen(<GroupListView />)

  expect(await screen.findByRole('link', { name: 'Support' })).toHaveAttribute(
    'href',
    '/admin/groups/grp-support',
  )
  expect(screen.queryByRole('link', { name: 'Quản trị viên' })).toBeNull()
  expect(
    screen.queryByRole('button', { name: 'Tùy chọn của nhóm Quản trị viên' }),
  ).toBeNull()
})

it('says why a group cannot be deleted', async () => {
  renderScreen(<GroupListView />)

  await openMenu('Người học')
  expect(menu()).toEqual([
    ['Sửa nhóm và quyền', true],
    ['Nhóm hệ thống, không xóa được', false],
  ])
  await userEvent.keyboard('{Escape}')

  await openMenu('Editor')
  expect(menu()[1]).toEqual(['Còn thành viên, chưa xóa được', false])
})

it('deletes an empty group after the admin confirms', async () => {
  const deleted: unknown[] = []
  server.use(
    http.delete('*/v1/group/:id', ({ params }) => {
      deleted.push(params.id)
      return HttpResponse.json({ success: true })
    }),
  )
  renderScreen(<GroupListView />)

  await openMenu('Support')
  await userEvent.click(screen.getByRole('menuitem', { name: 'Xóa nhóm' }))
  await userEvent.click(screen.getByRole('button', { name: 'Xóa nhóm' }))

  await waitFor(() =>
    expect(toast.success).toHaveBeenCalledWith('Đã xóa nhóm Support'),
  )
  expect(deleted).toEqual(['grp-support'])
})

it('creates an empty group, then opens it to choose its permissions', async () => {
  const bodies: unknown[] = []
  server.use(
    http.post('*/v1/group', async ({ request }) => {
      bodies.push(await request.json())
      return HttpResponse.json({ success: true, data: { id: 'grp-new' } })
    }),
  )
  renderScreen(<GroupListView />)

  await userEvent.click(screen.getByRole('button', { name: 'Tạo nhóm' }))
  await userEvent.type(screen.getByLabelText('Tên nhóm'), 'Moderator')
  await userEvent.click(
    screen.getByRole('button', { name: 'Tạo rồi chọn quyền' }),
  )

  await waitFor(() =>
    expect(adminPage.push).toHaveBeenCalledWith('/admin/groups/grp-new'),
  )
  expect(bodies).toEqual([
    { name: 'Moderator', description: '', permissionIds: [] },
  ])
})

it('only shows the list to an admin who may not change groups', async () => {
  openAdminPage([PERMISSION.GROUP.LIST])
  renderScreen(<GroupListView />)

  expect(await screen.findByText('Support')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Tạo nhóm' })).toBeNull()
  expect(screen.queryByRole('button', { name: /Tùy chọn/ })).toBeNull()
})
