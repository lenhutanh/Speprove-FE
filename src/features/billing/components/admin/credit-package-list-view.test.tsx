import { CREDIT_PACKAGE_PERMISSION } from '@/features/billing/credit-package.constants'
import type { AdminCreditPackage } from '@/features/billing/credit-package.type'
import { mockAdminPackages } from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CreditPackageListView } from './credit-package-list-view'

const permissions = new Set<string>()

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (permission?: string | readonly string[]) =>
      !permission || permissions.has(String(permission)),
  }),
  useQueryParams: () => ({ createQueryString: () => '' }),
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <CreditPackageListView />
    </QueryClientProvider>,
  )
}

const useCatalog = (data: AdminCreditPackage[] = mockAdminPackages) =>
  server.use(
    http.get('*/v1/credit-package/all', () =>
      HttpResponse.json({ success: true, data }),
    ),
  )

const rowOf = (text: string) =>
  screen.getByRole('row', { name: new RegExp(text) })

async function openMenu(
  user: ReturnType<typeof userEvent.setup>,
  price: string,
) {
  await screen.findByText(price)
  await user.click(
    within(rowOf(price)).getByRole('button', { name: 'Thao tác' }),
  )
}

const menuLabels = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent)

const grantAll = () =>
  Object.values(CREDIT_PACKAGE_PERMISSION).forEach((p) => permissions.add(p))

describe('CreditPackageListView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    permissions.clear()
    grantAll()
  })

  it('[AC4] lists every package with its price, bonus, credit and status', async () => {
    useCatalog()
    renderView()

    expect(await screen.findByText('30.000đ')).toBeInTheDocument()
    const draft = rowOf('30.000đ')
    expect(within(draft).getAllByRole('cell')[0]).toHaveTextContent('1')
    expect(within(draft).getByText('+10%')).toBeInTheDocument()
    expect(within(draft).getByText('330')).toBeInTheDocument()
    expect(within(draft).getByText('Bản nháp')).toBeInTheDocument()

    const active = rowOf('50.000đ')
    expect(within(active).getByText('+15%')).toBeInTheDocument()
    expect(within(active).getByText('575')).toBeInTheDocument()
    expect(within(active).getByText('Hoạt động')).toBeInTheDocument()

    const paused = rowOf('100.000đ')
    expect(within(paused).getByText('0%')).toBeInTheDocument()
    expect(within(paused).getByText('Tạm dừng')).toBeInTheDocument()
  })

  it('[AC4] shows skeleton rows and no data while the list loads', async () => {
    let requested = false
    server.use(
      http.get('*/v1/credit-package/all', () => {
        requested = true
        return new Promise(() => {})
      }),
    )
    const { container } = renderView()

    expect(container.querySelectorAll('[data-slot="skeleton"]').length).toBe(
      4 * 7,
    )
    expect(screen.queryByText('Chưa có gói credit nào')).toBeNull()
    await vi.waitFor(() => expect(requested).toBe(true))
  })

  it('[AC4] shows the empty state and the retry on error', async () => {
    useCatalog([])
    const { unmount } = renderView()
    expect(
      await screen.findByText('Chưa có gói credit nào'),
    ).toBeInTheDocument()
    unmount()

    useCatalog()
    server.use(
      http.get(
        '*/v1/credit-package/all',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderView()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('30.000đ')).toBeInTheDocument()
  })

  it('[AC5] hides the add button without CREATE and the menu without any action permission', async () => {
    permissions.clear()
    useCatalog()
    renderView()

    await screen.findByText('30.000đ')

    expect(screen.queryByRole('button', { name: /Thêm gói/ })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Thao tác' })).toBeNull()
  })

  it('[AC5] offers the actions of each status', async () => {
    const user = userEvent.setup()
    useCatalog()
    renderView()

    await openMenu(user, '30.000đ')
    expect(menuLabels()).toEqual(['Chỉnh sửa', 'Kích hoạt', 'Xóa bản nháp'])
    await user.keyboard('{Escape}')

    await openMenu(user, '50.000đ')
    expect(menuLabels()).toEqual(['Chỉnh sửa', 'Tạm dừng'])
    await user.keyboard('{Escape}')

    await openMenu(user, '100.000đ')
    expect(menuLabels()).toEqual(['Chỉnh sửa', 'Kích hoạt'])
  })

  it('[AC5] hides the delete action without DELETE', async () => {
    permissions.delete(CREDIT_PACKAGE_PERMISSION.DELETE)
    const user = userEvent.setup()
    useCatalog()
    renderView()

    await openMenu(user, '30.000đ')

    expect(menuLabels()).toEqual(['Chỉnh sửa', 'Kích hoạt'])
  })

  describe('form', () => {
    it('[AC6] adds a draft with the price and the bonus and says that it is a draft', async () => {
      const user = userEvent.setup()
      let body: unknown
      useCatalog()
      server.use(
        http.post('*/v1/credit-package', async ({ request }) => {
          body = await request.json()
          return HttpResponse.json({
            success: true,
            data: mockAdminPackages[0],
          })
        }),
      )
      renderView()

      await user.click(await screen.findByRole('button', { name: /Thêm gói/ }))
      expect(screen.getByText(/Gói mới là bản nháp/)).toBeInTheDocument()
      const price = screen.getByLabelText(/Giá/)
      await user.clear(price)
      await user.type(price, '30000')
      const bonus = screen.getByLabelText(/Tặng thêm/)
      await user.clear(bonus)
      await user.type(bonus, '10')
      await user.click(screen.getByRole('button', { name: 'Thêm gói' }))

      await vi.waitFor(() => expect(toast.success).toHaveBeenCalled())
      expect(body).toEqual({ amount: 30000, bonusPercent: 10 })
    })

    it('[AC6] refuses a price that is not a multiple of 100 before it sends anything', async () => {
      const user = userEvent.setup()
      let sent = false
      useCatalog()
      server.use(
        http.post('*/v1/credit-package', () => {
          sent = true
          return HttpResponse.json({ success: true, data: {} })
        }),
      )
      renderView()

      await user.click(await screen.findByRole('button', { name: /Thêm gói/ }))
      const price = screen.getByLabelText(/Giá/)
      await user.clear(price)
      await user.type(price, '30050')
      await user.click(screen.getByRole('button', { name: 'Thêm gói' }))

      expect(
        await screen.findByText('Giá phải chia hết cho 100'),
      ).toBeInTheDocument()
      expect(sent).toBe(false)
    })

    it('[AC6] edits a package and keeps the dialog open with the server error for a duplicate price', async () => {
      const user = userEvent.setup()
      useCatalog()
      server.use(
        http.put('*/v1/credit-package/:id', () =>
          HttpResponse.json(
            {
              success: false,
              message: 'A credit package with this price already exists',
            },
            { status: 409 },
          ),
        ),
      )
      renderView()

      await openMenu(user, '50.000đ')
      await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))
      const price = screen.getByLabelText(/Giá/)
      expect(price).toHaveValue(50000)
      await user.clear(price)
      await user.type(price, '30000')
      await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

      await vi.waitFor(() => expect(toast.error).toHaveBeenCalled())
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })

  describe('confirms', () => {
    const confirmDialog = () => screen.getByRole('alertdialog')

    it('[AC7] activating names the package by its price and credit, then sends ACTIVE', async () => {
      const user = userEvent.setup()
      let body: unknown
      useCatalog()
      server.use(
        http.put('*/v1/credit-package/:id/status', async ({ request }) => {
          body = await request.json()
          return HttpResponse.json({ success: true, data: {}, message: 'ok' })
        }),
      )
      renderView()

      await openMenu(user, '30.000đ')
      await user.click(screen.getByRole('menuitem', { name: 'Kích hoạt' }))
      expect(confirmDialog()).toHaveTextContent('30.000đ, 330 credit')
      await user.click(
        within(confirmDialog()).getByRole('button', { name: 'Kích hoạt' }),
      )

      await vi.waitFor(() => expect(toast.success).toHaveBeenCalled())
      expect(body).toEqual({ status: 'ACTIVE' })
    })

    it('[AC7] pausing the only ACTIVE package warns that learners cannot top up', async () => {
      const user = userEvent.setup()
      useCatalog()
      renderView()

      await openMenu(user, '50.000đ')
      await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))

      expect(confirmDialog()).toHaveTextContent('không thể nạp credit')
    })

    it('[AC7] pausing a package while another is ACTIVE has no such warning', async () => {
      const user = userEvent.setup()
      useCatalog([
        ...mockAdminPackages,
        { ...mockAdminPackages[1], id: 'pkg-other', amount: 200000 },
      ])
      renderView()

      await openMenu(user, '50.000đ')
      await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))

      expect(confirmDialog()).not.toHaveTextContent('không thể nạp credit')
    })

    it('[AC7] deleting a draft says it cannot be restored and shows the server error', async () => {
      const user = userEvent.setup()
      useCatalog()
      server.use(
        http.delete('*/v1/credit-package/:id', () =>
          HttpResponse.json(
            { success: false, message: 'Only a draft can be deleted' },
            { status: 409 },
          ),
        ),
      )
      renderView()

      await openMenu(user, '30.000đ')
      await user.click(screen.getByRole('menuitem', { name: 'Xóa bản nháp' }))
      expect(confirmDialog()).toHaveTextContent('không thể khôi phục')
      await user.click(
        within(confirmDialog()).getByRole('button', { name: 'Xóa' }),
      )

      await vi.waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith('Only a draft can be deleted'),
      )
    })
  })
})

describe('CreditPackageListView success paths', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    permissions.clear()
    grantAll()
  })

  it('[AC6] saves an edit with the new price and bonus and closes the dialog', async () => {
    const user = userEvent.setup()
    const calls: { id: string; body: unknown }[] = []
    useCatalog()
    server.use(
      http.put('*/v1/credit-package/:id', async ({ params, request }) => {
        calls.push({ id: String(params.id), body: await request.json() })
        return HttpResponse.json({ success: true, data: {}, message: 'Saved' })
      }),
    )
    renderView()

    await openMenu(user, '50.000đ')
    await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))
    const bonus = screen.getByLabelText(/Tặng thêm/)
    expect(bonus).toHaveValue(15)
    await user.clear(bonus)
    await user.type(bonus, '25')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith('Saved'))
    expect(calls).toEqual([
      { id: 'pkg-active', body: { amount: 50000, bonusPercent: 25 } },
    ])
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('[AC6] keeps the save button off until the edit changes something', async () => {
    const user = userEvent.setup()
    useCatalog()
    renderView()

    await openMenu(user, '50.000đ')
    await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))

    expect(screen.getByRole('button', { name: 'Lưu thay đổi' })).toBeDisabled()
  })

  it('[AC6] closes the dialog with Huỷ and sends nothing', async () => {
    const user = userEvent.setup()
    let sent = false
    useCatalog()
    server.use(
      http.put('*/v1/credit-package/:id', () => {
        sent = true
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    renderView()

    await openMenu(user, '50.000đ')
    await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))
    await user.click(screen.getByRole('button', { name: 'Huỷ' }))

    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(sent).toBe(false)
  })

  it('[AC7] pausing sends INACTIVE', async () => {
    const user = userEvent.setup()
    let body: unknown
    useCatalog()
    server.use(
      http.put('*/v1/credit-package/:id/status', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, data: {}, message: 'ok' })
      }),
    )
    renderView()

    await openMenu(user, '50.000đ')
    await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', {
        name: 'Tạm dừng',
      }),
    )

    await vi.waitFor(() => expect(toast.success).toHaveBeenCalled())
    expect(body).toEqual({ status: 'INACTIVE' })
  })

  it('[AC7] deleting a draft sends DELETE for that package', async () => {
    const user = userEvent.setup()
    const deleted: string[] = []
    useCatalog()
    server.use(
      http.delete('*/v1/credit-package/:id', ({ params }) => {
        deleted.push(String(params.id))
        return HttpResponse.json({ success: true, data: null, message: 'Gone' })
      }),
    )
    renderView()

    await openMenu(user, '30.000đ')
    await user.click(screen.getByRole('menuitem', { name: 'Xóa bản nháp' }))
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', {
        name: 'Xóa',
      }),
    )

    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith('Gone'))
    expect(deleted).toEqual(['pkg-draft'])
  })

  it('[AC7] cancelling a confirm sends nothing', async () => {
    const user = userEvent.setup()
    let sent = false
    useCatalog()
    server.use(
      http.put('*/v1/credit-package/:id/status', () => {
        sent = true
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    renderView()

    await openMenu(user, '30.000đ')
    await user.click(screen.getByRole('menuitem', { name: 'Kích hoạt' }))
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', {
        name: 'Hủy',
      }),
    )

    await vi.waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(sent).toBe(false)
  })
})
