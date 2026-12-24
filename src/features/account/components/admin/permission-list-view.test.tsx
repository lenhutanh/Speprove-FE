import { ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockPermissionGroups } from '@/testing/fixtures/account'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { PermissionListView } from './permission-list-view'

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

const PERMISSIONS = [
  ...Object.values(PERMISSION.PERMISSION),
  ...Object.values(PERMISSION.PERMISSION_GROUP),
]

const press = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }))

const choose = async (field: string, option: string) => {
  await userEvent.click(screen.getByRole('combobox', { name: field }))
  await userEvent.click(await screen.findByRole('option', { name: option }))
}

const codes = async () => {
  await screen.findAllByRole('rowheader')
  return screen
    .getAllByText(/^[A-Z_]+:[A-Z_]+$/)
    .map((element) => element.textContent)
}

/** Collects what is sent to one address, and answers with this error code. */
const collect = (
  method: 'post' | 'put' | 'delete',
  path: string,
  errorCode?: string,
) => {
  const requests: unknown[] = []
  server.use(
    http[method](path, async ({ request, params }) => {
      requests.push([
        params.id,
        method === 'delete' ? null : await request.json(),
      ])
      return HttpResponse.json(
        { success: !errorCode, errorCode, data: {} },
        { status: errorCode ? 409 : 200 },
      )
    }),
  )
  return requests
}

beforeEach(() => {
  openAdminPage(PERMISSIONS)
  server.use(
    http.get('*/v1/permission-group', () =>
      HttpResponse.json({ success: true, data: mockPermissionGroups }),
    ),
  )
})

describe('the table', () => {
  it('lists every permission with its section and whether it is in use', async () => {
    renderScreen(<PermissionListView />)

    const row = within(await screen.findByRole('row', { name: /REPORT:VIEW/ }))
    expect(row.getByText('Xem báo cáo')).toBeInTheDocument()
    expect(row.getByText('Báo cáo')).toBeInTheDocument()
    expect(row.getByText('Chưa dùng')).toBeInTheDocument()
    expect(await codes()).toEqual(['ACCOUNT:LIST', 'REPORT:VIEW'])
  })

  it.each([
    [{ search: 'danh sách' }, ['ACCOUNT:LIST']],
    [{ search: 'report' }, ['REPORT:VIEW']],
    [{ section: 'pg-report' }, ['REPORT:VIEW']],
    [{ status: 'USED' }, ['ACCOUNT:LIST']],
    [{ status: 'UNUSED' }, ['REPORT:VIEW']],
  ])('keeps what matches %o', async (params, expected) => {
    openAdminPage(PERMISSIONS, params as unknown as Record<string, string>)
    renderScreen(<PermissionListView />)

    expect(await codes()).toEqual(expected)
  })

  it('deletes only a permission that is not in use', async () => {
    const requests = collect('delete', '*/v1/permission/:id')
    renderScreen(<PermissionListView />)

    await press('Tùy chọn của ACCOUNT:LIST')
    expect(
      screen.getByRole('menuitem', { name: 'Đang dùng, chưa xóa được' }),
    ).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{Escape}')

    await press('Tùy chọn của REPORT:VIEW')
    await userEvent.click(screen.getByRole('menuitem', { name: 'Xóa quyền' }))
    expect(screen.getByText(/2 nhóm đang có quyền này/)).toBeInTheDocument()
    await press('Xóa quyền')

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Đã xóa quyền REPORT:VIEW'),
    )
    expect(requests).toEqual([['perm-report-view', null]])
  })

  it('only shows the list to an admin who may not change it', async () => {
    openAdminPage([PERMISSION.PERMISSION_GROUP.LIST])
    renderScreen(<PermissionListView />)

    await codes()
    expect(screen.queryByRole('button', { name: 'Thêm quyền' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Sửa các mục' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Tùy chọn/ })).toBeNull()
  })
})

describe('the form of a permission', () => {
  const fill = async () => {
    renderScreen(<PermissionListView />)
    await codes()
    await press('Thêm quyền')
    await choose('Thuộc mục', 'Báo cáo')
    await userEvent.type(screen.getByLabelText('Tên quyền'), 'Xuất báo cáo')
    await userEvent.type(screen.getByLabelText('Mã quyền'), 'REPORT:EXPORT')
    await press('Thêm quyền')
  }

  it('adds a permission to a section', async () => {
    const requests = collect('post', '*/v1/permission')
    await fill()

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Đã thêm quyền REPORT:EXPORT'),
    )
    expect(requests).toEqual([
      [
        undefined,
        expect.objectContaining({
          permissionGroupId: 'pg-report',
          name: 'Xuất báo cáo',
          code: 'REPORT:EXPORT',
        }),
      ],
    ])
  })

  it('explains a code that is taken and keeps what was typed', async () => {
    collect('post', '*/v1/permission', ErrorCodes.DUPLICATE_ENTRY)
    await fill()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Đã có quyền khác dùng tên hoặc mã này.',
    )
    expect(screen.getByLabelText('Mã quyền')).toHaveValue('REPORT:EXPORT')
  })

  it('keeps the code of a permission in use', async () => {
    const requests = collect('put', '*/v1/permission/:id')
    renderScreen(<PermissionListView />)

    await press('Tùy chọn của ACCOUNT:LIST')
    await userEvent.click(screen.getByRole('menuitem', { name: 'Sửa' }))
    expect(screen.queryByLabelText('Mã quyền')).toBeNull()
    await userEvent.type(screen.getByLabelText('Tên quyền'), ' học viên')
    await press('Lưu thay đổi')

    await waitFor(() => expect(toast.success).toHaveBeenCalled())
    expect(requests).toEqual([
      [
        'perm-account-list',
        {
          permissionGroupId: 'pg-account',
          name: 'Danh sách tài khoản học viên',
          description: 'List all accounts',
        },
      ],
    ])
  })
})

describe('the sections', () => {
  const open = async () => {
    renderScreen(<PermissionListView />)
    await codes()
    await press('Sửa các mục')
  }

  it('adds a section', async () => {
    const requests = collect('post', '*/v1/permission-group')
    await open()

    await userEvent.type(screen.getByLabelText('Thêm mục mới'), 'Hỗ trợ')
    await press('Thêm mục')

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Đã thêm mục Hỗ trợ'),
    )
    expect(requests).toEqual([[undefined, { name: 'Hỗ trợ' }]])
    expect(screen.getByLabelText('Thêm mục mới')).toHaveValue('')
  })

  it('renames a section in its row', async () => {
    const requests = collect('put', '*/v1/permission-group/:id')
    await open()

    await press('Đổi tên mục Báo cáo')
    await userEvent.type(
      screen.getByLabelText('Tên mới của mục Báo cáo'),
      ' tháng',
    )
    await press('Lưu tên')

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        'Đã đổi tên mục thành Báo cáo tháng',
      ),
    )
    expect(requests).toEqual([['pg-report', { name: 'Báo cáo tháng' }]])
  })

  it('deletes only an empty section', async () => {
    const requests = collect('delete', '*/v1/permission-group/:id')
    await open()

    expect(screen.queryByRole('button', { name: 'Xóa mục Báo cáo' })).toBeNull()
    await press('Xóa mục Trống')
    await press('Xóa mục')

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Đã xóa mục Trống'),
    )
    expect(requests).toEqual([['pg-empty', null]])
  })
})
