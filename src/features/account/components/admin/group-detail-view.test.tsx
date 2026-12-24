import { ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockAdminGroups, mockPermissions } from '@/testing/fixtures/account'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { GroupDetailView } from './group-detail-view'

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

const box = (name: string) => screen.findByRole('checkbox', { name })
const saveButton = () => screen.getByRole('button', { name: 'Lưu nhóm' })

const saveGroups = () => {
  const bodies: unknown[] = []
  server.use(
    http.put('*/v1/group/:id', async ({ request }) => {
      bodies.push(await request.json())
      return HttpResponse.json({ success: true })
    }),
  )
  return bodies
}

beforeEach(() => {
  openAdminPage(Object.values(PERMISSION.GROUP))
  adminPage.user.isSuperAdmin = true
  server.use(
    http.get('*/v1/group', () =>
      HttpResponse.json({ success: true, data: mockAdminGroups }),
    ),
    http.get('*/v1/permission', () =>
      HttpResponse.json({ success: true, data: mockPermissions }),
    ),
  )
})

it('saves the permissions that are ticked, and only when something changed', async () => {
  const bodies = saveGroups()
  renderScreen(<GroupDetailView groupId='grp-support' />)

  expect(await box('Danh sách tài khoản')).toBeChecked()
  expect(saveButton()).toBeDisabled()
  await userEvent.click(await box('Chi tiết tài khoản'))
  await userEvent.click(saveButton())

  await waitFor(() =>
    expect(toast.success).toHaveBeenCalledWith('Đã lưu nhóm Support'),
  )
  expect(bodies).toEqual([
    {
      name: 'Support',
      description: 'Hỗ trợ học viên',
      permissionIds: ['perm-account-list', 'perm-account-view'],
    },
  ])
})

it('ticks and clears a whole section from its title', async () => {
  renderScreen(<GroupDetailView groupId='grp-support' />)

  const section = await box('Quản lý tài khoản')
  expect(section).toHaveAttribute('data-state', 'indeterminate')
  await userEvent.click(section)
  expect(await box('Chi tiết tài khoản')).toBeChecked()
  await userEvent.click(section)
  expect(await box('Danh sách tài khoản')).not.toBeChecked()
})

it('locks a permission the admin does not hold, unless the group has it already', async () => {
  adminPage.user.isSuperAdmin = false
  adminPage.permissions.add(PERMISSION.ACCOUNT.VIEW)
  renderScreen(<GroupDetailView groupId='grp-support' />)

  expect(await box('Chi tiết tài khoản')).toBeEnabled()
  expect(await box('Danh sách tài khoản')).toBeEnabled()
  expect(await box('Danh sách chủ đề')).toBeDisabled()
  expect(await box('Quản lý chủ đề')).toBeDisabled()
})

it('gives no admin permission to the group of the learners', async () => {
  renderScreen(<GroupDetailView groupId='grp-user' />)

  expect(await box('Danh sách tài khoản')).toBeDisabled()
  expect(screen.getByText(/nhóm của mọi người học/)).toBeInTheDocument()
})

it('does not send the name of a system group', async () => {
  const bodies = saveGroups()
  renderScreen(<GroupDetailView groupId='grp-user' />)

  const description = await screen.findByLabelText('Dùng cho')
  await userEvent.clear(description)
  await userEvent.type(description, 'Mọi người học')
  await userEvent.click(saveButton())

  await waitFor(() => expect(toast.success).toHaveBeenCalled())
  expect(screen.queryByLabelText('Tên nhóm')).toBeNull()
  expect(bodies).toEqual([{ description: 'Mọi người học', permissionIds: [] }])
})

it('only shows the Admin group', async () => {
  renderScreen(<GroupDetailView groupId='grp-admin' />)

  expect(await box('Danh sách tài khoản')).toBeDisabled()
  expect(screen.queryByRole('button', { name: 'Lưu nhóm' })).toBeNull()
})

it('explains a name that is taken', async () => {
  server.use(
    http.put('*/v1/group/:id', () =>
      HttpResponse.json(
        { success: false, errorCode: ErrorCodes.DUPLICATE_ENTRY },
        { status: 409 },
      ),
    ),
  )
  renderScreen(<GroupDetailView groupId='grp-support' />)

  await userEvent.type(await screen.findByLabelText('Tên nhóm'), ' 2')
  await userEvent.click(saveButton())

  expect(await screen.findByRole('alert')).toHaveTextContent(/tên/)
})

it('says so when the group does not exist any more', async () => {
  renderScreen(<GroupDetailView groupId='grp-gone' />)

  expect(await screen.findByText('Không tìm thấy nhóm này')).toBeInTheDocument()
})
