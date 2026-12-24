import { ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import {
  mockAccountMeta,
  mockAdminAccounts,
  mockAdminGroups,
} from '@/testing/fixtures/account'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { AccountListView } from './account-list-view'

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
  PERMISSION.ACCOUNT.LIST,
  PERMISSION.ACCOUNT.UPDATE_STATUS,
  PERMISSION.ACCOUNT.ASSIGN_GROUP,
  PERMISSION.GROUP.LIST,
]

const useAccounts = (
  data = mockAdminAccounts,
  onRequest?: (url: URL) => void,
) =>
  server.use(
    http.get('*/v1/account', ({ request }) => {
      onRequest?.(new URL(request.url))
      return HttpResponse.json({ success: true, data, meta: mockAccountMeta })
    }),
    http.get('*/v1/group', () =>
      HttpResponse.json({ success: true, data: mockAdminGroups }),
    ),
  )

const rowOf = (text: string) =>
  screen.findByRole('row', { name: new RegExp(text) })

const openMenu = async (name: string) =>
  userEvent.click(
    await screen.findByRole('button', { name: `Tùy chọn của ${name}` }),
  )

const choose = (name: string) =>
  userEvent.click(screen.getByRole('menuitem', { name }))

const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))

const menuLabels = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent)

beforeEach(() => openAdminPage(PERMISSIONS))

describe('the list', () => {
  it('shows each account with its group, credit and status', async () => {
    useAccounts()
    renderScreen(<AccountListView />)

    const learner = within(await rowOf('Nguyen An'))
    expect(learner.getByText('an@example.com')).toBeInTheDocument()
    expect(learner.getByText('Người học')).toBeInTheDocument()
    expect(learner.getByText('Hoạt động')).toBeInTheDocument()
    expect(learner.getByText('120')).toBeInTheDocument()
    expect(
      within(await rowOf('Tran Binh')).getByText('Đã khóa'),
    ).toBeInTheDocument()
  })

  it('still shows an account whose group is gone', async () => {
    useAccounts([{ ...mockAdminAccounts[0], group: null }])
    renderScreen(<AccountListView />)

    expect(
      within(await rowOf('Nguyen An')).getByText('Chưa có nhóm'),
    ).toBeInTheDocument()
  })

  it('asks for what the address holds', async () => {
    openAdminPage(PERMISSIONS, {
      search: 'an',
      status: 'LOCKED',
      groupId: 'grp-user',
      page: '2',
    })
    let url: URL | undefined
    useAccounts([], (requested) => (url = requested))
    renderScreen(<AccountListView />)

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

  it('offers to load again after an error', async () => {
    useAccounts()
    server.use(
      http.get(
        '*/v1/account',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderScreen(<AccountListView />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('Nguyen An')).toBeInTheDocument()
  })
})

describe('the menu of an account', () => {
  it('locks an active account and unlocks a locked one', async () => {
    useAccounts()
    renderScreen(<AccountListView />)

    await openMenu('Nguyen An')
    expect(menuLabels()).toEqual(['Đổi nhóm', 'Khóa tài khoản'])
    await userEvent.keyboard('{Escape}')

    await openMenu('Tran Binh')
    expect(menuLabels()).toEqual(['Đổi nhóm', 'Mở khóa'])
  })

  it('is missing on a super admin, on oneself and on another admin', async () => {
    useAccounts()
    renderScreen(<AccountListView />)

    await rowOf('Nguyen An')
    for (const name of ['Super Admin', 'Le Minh', 'Pham Quan'])
      expect(
        screen.queryByRole('button', { name: `Tùy chọn của ${name}` }),
      ).toBeNull()
  })

  it('lets a super admin change another admin', async () => {
    adminPage.user.isSuperAdmin = true
    useAccounts()
    renderScreen(<AccountListView />)

    await openMenu('Pham Quan')
    expect(menuLabels()).toEqual(['Đổi nhóm', 'Khóa tài khoản'])
  })

  it('does not ask for the groups, nor offer to move, without GROUP:LIST', async () => {
    openAdminPage(PERMISSIONS.filter((code) => code !== PERMISSION.GROUP.LIST))
    const askForGroups = vi.fn()
    useAccounts()
    server.use(
      http.get('*/v1/group', () => {
        askForGroups()
        return HttpResponse.json({ success: false }, { status: 403 })
      }),
    )
    renderScreen(<AccountListView />)

    await openMenu('Nguyen An')
    expect(menuLabels()).toEqual(['Khóa tài khoản'])
    expect(askForGroups).not.toHaveBeenCalled()
  })

  it('is missing without any permission to change an account', async () => {
    openAdminPage([PERMISSION.ACCOUNT.LIST])
    useAccounts()
    renderScreen(<AccountListView />)

    await rowOf('Nguyen An')
    expect(screen.queryByRole('button', { name: /Tùy chọn/ })).toBeNull()
  })
})

describe('lock and unlock', () => {
  const useStatusRequests = (status = 200) => {
    const requests: unknown[] = []
    useAccounts()
    server.use(
      http.patch('*/v1/account/:id/status', async ({ request, params }) => {
        requests.push([params.id, await request.json()])
        return HttpResponse.json(
          { success: status === 200, message: 'English text' },
          { status },
        )
      }),
    )
    renderScreen(<AccountListView />)
    return requests
  }

  it('locks only after the admin confirms', async () => {
    const requests = useStatusRequests()

    await openMenu('Nguyen An')
    await choose('Khóa tài khoản')
    expect(screen.getByText(/sẽ bị đăng xuất ngay/)).toBeInTheDocument()
    await press('Để sau')
    expect(requests).toEqual([])

    await openMenu('Nguyen An')
    await choose('Khóa tài khoản')
    await press('Khóa tài khoản')
    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        'Đã khóa tài khoản của Nguyen An',
      ),
    )
    expect(requests).toEqual([['acc-learner', { status: 'LOCKED' }]])
  })

  it('unlocks a locked account', async () => {
    const requests = useStatusRequests()

    await openMenu('Tran Binh')
    await choose('Mở khóa')
    await press('Mở khóa')

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Đã mở khóa cho Tran Binh'),
    )
    expect(requests).toEqual([['acc-locked', { status: 'ACTIVE' }]])
  })

  it('says in Vietnamese that the lock failed', async () => {
    useStatusRequests(500)

    await openMenu('Nguyen An')
    await choose('Khóa tài khoản')
    await press('Khóa tài khoản')

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Chưa khóa được tài khoản. Bạn thử lại nhé.',
      ),
    )
  })
})

describe('move to another group', () => {
  const openGroupSelect = async () => {
    await openMenu('Nguyen An')
    await choose('Đổi nhóm')
    await userEvent.click(screen.getByRole('combobox', { name: 'Nhóm mới' }))
  }

  it('sends the new group', async () => {
    const requests: unknown[] = []
    useAccounts()
    server.use(
      http.patch('*/v1/account/:id/group', async ({ request, params }) => {
        requests.push([params.id, await request.json()])
        return HttpResponse.json({ success: true })
      }),
    )
    renderScreen(<AccountListView />)

    await openMenu('Nguyen An')
    await choose('Đổi nhóm')
    expect(screen.getByRole('button', { name: 'Đổi nhóm' })).toBeDisabled()
    await userEvent.click(screen.getByRole('combobox', { name: 'Nhóm mới' }))
    await userEvent.click(
      await screen.findByRole('option', { name: 'Support' }),
    )
    await press('Đổi nhóm')

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        'Đã chuyển Nguyen An sang nhóm Support',
      ),
    )
    expect(requests).toEqual([['acc-learner', { groupId: 'grp-support' }]])
  })

  it('cannot choose a group with a permission the admin does not hold', async () => {
    useAccounts()
    renderScreen(<AccountListView />)
    await openGroupSelect()

    expect(
      await screen.findByRole('option', { name: 'Quản trị viên' }),
    ).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('option', { name: 'Support' })).not.toHaveAttribute(
      'aria-disabled',
      'true',
    )
  })

  it('explains a refusal of the server inside the form', async () => {
    useAccounts()
    server.use(
      http.patch('*/v1/account/:id/group', () =>
        HttpResponse.json(
          { success: false, errorCode: ErrorCodes.FORBIDDEN },
          { status: 403 },
        ),
      ),
    )
    renderScreen(<AccountListView />)
    await openGroupSelect()
    await userEvent.click(
      await screen.findByRole('option', { name: 'Support' }),
    )
    await press('Đổi nhóm')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Nhóm này có quyền mà bạn chưa có',
    )
  })
})
