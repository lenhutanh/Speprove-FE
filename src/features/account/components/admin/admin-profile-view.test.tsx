import { ErrorCodes } from '@/constants'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { AdminProfileView } from './admin-profile-view'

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

const press = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }))

beforeEach(() => openAdminPage([]))

it('shows who is signed in, without what learners tell about themselves', async () => {
  renderScreen(<AdminProfileView />)

  expect(screen.getByRole('heading', { name: 'Le Minh' })).toBeInTheDocument()
  expect(screen.getByText('Nhóm Quản trị viên')).toBeInTheDocument()
  expect(screen.getByText('me@example.com')).toBeInTheDocument()

  await press('Chỉnh sửa')
  expect(screen.getByLabelText('Họ và tên')).toHaveValue('Le Minh')
  expect(screen.queryByText('Sở thích')).toBeNull()
})

it('opens for an account whose group is gone', () => {
  adminPage.user = { ...adminPage.user, group: null as never }
  renderScreen(<AdminProfileView />)

  expect(screen.getByRole('heading', { name: 'Le Minh' })).toBeInTheDocument()
})

it('changes the name', async () => {
  const bodies: unknown[] = []
  server.use(
    http.put('*/v1/account/update-profile', async ({ request }) => {
      bodies.push(await request.json())
      return HttpResponse.json({ success: true, data: adminPage.user })
    }),
  )
  renderScreen(<AdminProfileView />)

  await press('Chỉnh sửa')
  await userEvent.type(screen.getByLabelText('Họ và tên'), ' Anh')
  await press('Lưu thay đổi')

  await waitFor(() =>
    expect(toast.success).toHaveBeenCalledWith('Đã lưu hồ sơ'),
  )
  expect(bodies).toEqual([{ fullName: 'Le Minh Anh' }])
})

it('opens the password form in place and explains a wrong password', async () => {
  server.use(
    http.put('*/v1/auth/change-password', () =>
      HttpResponse.json(
        { success: false, errorCode: ErrorCodes.BAD_REQUEST },
        { status: 400 },
      ),
    ),
  )
  renderScreen(<AdminProfileView />)

  await press('Đổi mật khẩu')
  await userEvent.type(screen.getByLabelText('Mật khẩu hiện tại'), 'Wrong1234!')
  await userEvent.type(screen.getByLabelText('Mật khẩu mới'), 'Password1!')
  await userEvent.type(
    screen.getByLabelText('Nhập lại mật khẩu mới'),
    'Password1!',
  )
  await press('Lưu mật khẩu mới')
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Mật khẩu hiện tại chưa đúng.',
  )

  await press('Hủy')
  expect(screen.getByRole('button', { name: 'Đổi mật khẩu' })).toBeEnabled()
})

it('lets an account of Google add a password', async () => {
  adminPage.user = { ...adminPage.user, hasPassword: false }
  renderScreen(<AdminProfileView />)

  await press('Đặt mật khẩu')
  expect(screen.queryByLabelText('Mật khẩu hiện tại')).toBeNull()
})
