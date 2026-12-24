import { ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import type { AdminCreditPackage } from '@/features/billing/credit-package.type'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockAdminPackages } from '@/testing/fixtures/billing'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { CreditPackageListView } from './credit-package-list-view'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const { CREATE, UPDATE, DELETE } = PERMISSION.CREDIT_PACKAGE
const ALL = Object.values(PERMISSION.CREDIT_PACKAGE)

const answerPackages = (data: AdminCreditPackage[] = mockAdminPackages) =>
  server.use(
    http.get('*/v1/credit-package/all', () =>
      HttpResponse.json({ success: true, data }),
    ),
  )

type Call = { path: string; body: unknown }

/** Records what is written, and answers it with a refusal when one is given. */
const recordWrites = (refusal?: { status: number; errorCode: string }) => {
  const calls: Call[] = []
  const answer = async ({ request }: { request: Request }) => {
    const text = await request.text()
    calls.push({
      path: `${request.method} ${new URL(request.url).pathname.split('/v1/')[1]}`,
      body: text ? JSON.parse(text) : undefined,
    })
    return refusal
      ? HttpResponse.json(
          {
            success: false,
            message: 'In English',
            errorCode: refusal.errorCode,
          },
          { status: refusal.status },
        )
      : HttpResponse.json({ success: true, data: mockAdminPackages[0] })
  }
  server.use(
    http.post('*/v1/credit-package', answer),
    http.put('*/v1/credit-package/:id', answer),
    http.put('*/v1/credit-package/:id/status', answer),
    http.delete('*/v1/credit-package/:id', answer),
  )
  return calls
}

const rowOf = (price: string) =>
  within(screen.getByRole('row', { name: new RegExp(`^${price}`) }))

const openMenu = async (price: string) =>
  userEvent.click(
    await screen.findByRole('button', { name: `Tùy chọn của gói ${price}` }),
  )

const choose = async (price: string, action: string) => {
  await openMenu(price)
  await userEvent.click(screen.getByRole('menuitem', { name: action }))
}

const menuLabels = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent)

const retype = async (label: string, value: string) => {
  const field = screen.getByLabelText(label)
  await userEvent.clear(field)
  await userEvent.type(field, value)
}

const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))

const confirmation = () => screen.getByRole('alertdialog')

describe('CreditPackageListView', () => {
  beforeAll(stubPointerApis)
  beforeEach(() => {
    openAdminPage(ALL)
    answerPackages()
  })

  it('[AC4] lists every package with its price, bonus, credit and status', async () => {
    renderScreen(<CreditPackageListView />)

    expect(await screen.findByText('30.000đ')).toBeInTheDocument()
    const draft = rowOf('30.000đ')
    expect(draft.getByText('10%')).toBeInTheDocument()
    expect(draft.getByText('330')).toBeInTheDocument()
    expect(draft.getByText('Bản nháp')).toBeInTheDocument()
    expect(rowOf('50.000đ').getByText('Hoạt động')).toBeInTheDocument()

    const paused = rowOf('100.000đ')
    expect(paused.getByText('Không')).toBeInTheDocument()
    expect(paused.getByText('Tạm dừng')).toBeInTheDocument()
  })

  it('[AC4] shows the empty state', async () => {
    answerPackages([])
    renderScreen(<CreditPackageListView />)

    expect(
      await screen.findByText('Chưa có gói credit nào'),
    ).toBeInTheDocument()
  })

  it('[AC4] reads the list again after an error', async () => {
    server.use(
      http.get(
        '*/v1/credit-package/all',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderScreen(<CreditPackageListView />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('30.000đ')).toBeInTheDocument()
  })

  it('[AC5] has no button and no menu without the permissions', async () => {
    openAdminPage([])
    renderScreen(<CreditPackageListView />)

    await screen.findByText('30.000đ')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it.each([
    ['30.000đ', ALL, ['Sửa', 'Kích hoạt', 'Xóa bản nháp']],
    ['50.000đ', ALL, ['Sửa', 'Tạm dừng']],
    ['100.000đ', ALL, ['Sửa', 'Kích hoạt']],
    ['30.000đ', [CREATE, UPDATE], ['Sửa', 'Kích hoạt']],
    ['30.000đ', [DELETE], ['Xóa bản nháp']],
  ])('[AC5] offers for %s with %j: %j', async (price, codes, labels) => {
    openAdminPage(codes)
    renderScreen(<CreditPackageListView />)

    await openMenu(price)
    expect(menuLabels()).toEqual(labels)
  })

  describe('form', () => {
    it('[AC6] creates a draft and shows the credit before it is saved', async () => {
      const calls = recordWrites()
      renderScreen(<CreditPackageListView />)

      await press('Tạo gói')
      expect(screen.getByText(/Gói mới là bản nháp/)).toBeInTheDocument()
      await retype('Giá, đồng', '30000')
      await retype('Tặng thêm, %', '10')
      expect(screen.getByRole('dialog')).toHaveTextContent('Người học nhận 330')
      await press('Tạo bản nháp')

      await waitFor(() => expect(toast.success).toHaveBeenCalled())
      expect(calls).toEqual([
        {
          path: 'POST credit-package',
          body: { amount: 30000, bonusPercent: 10 },
        },
      ])
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('[AC6] refuses a price that is not a multiple of 100 and sends nothing', async () => {
      const calls = recordWrites()
      renderScreen(<CreditPackageListView />)

      await press('Tạo gói')
      await retype('Giá, đồng', '30050')
      await press('Tạo bản nháp')

      expect(
        await screen.findByText('Giá phải chia hết cho 100'),
      ).toBeInTheDocument()
      expect(calls).toEqual([])
    })

    it('[AC6] saves an edit once something has changed', async () => {
      const calls = recordWrites()
      renderScreen(<CreditPackageListView />)

      await choose('50.000đ', 'Sửa')
      expect(screen.getByLabelText('Giá, đồng')).toHaveValue(50000)
      expect(
        screen.getByRole('button', { name: 'Lưu thay đổi' }),
      ).toBeDisabled()
      await retype('Tặng thêm, %', '25')
      await press('Lưu thay đổi')

      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      expect(calls).toEqual([
        {
          path: 'PUT credit-package/pkg-active',
          body: { amount: 50000, bonusPercent: 25 },
        },
      ])
      expect(toast.success).toHaveBeenCalledWith('Đã lưu gói 50.000đ')
    })

    it('[AC6] stays open and says that the price is taken', async () => {
      recordWrites({ status: 409, errorCode: ErrorCodes.DUPLICATE_ENTRY })
      renderScreen(<CreditPackageListView />)

      await choose('50.000đ', 'Sửa')
      await retype('Giá, đồng', '30000')
      await press('Lưu thay đổi')

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Đã có gói khác cùng giá này.',
      )
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })

  describe('confirms', () => {
    const accept = (name: string) =>
      userEvent.click(within(confirmation()).getByRole('button', { name }))

    it('[AC7] activating says what learners will buy, then sends ACTIVE', async () => {
      const calls = recordWrites()
      renderScreen(<CreditPackageListView />)

      await choose('30.000đ', 'Kích hoạt')
      expect(confirmation()).toHaveTextContent('30.000đ nhận 330 credit')
      await accept('Kích hoạt')

      await waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith('Đã kích hoạt gói 30.000đ'),
      )
      expect(calls).toEqual([
        {
          path: 'PUT credit-package/pkg-draft/status',
          body: { status: 'ACTIVE' },
        },
      ])
    })

    it('[AC7] pausing the only active package warns, then sends INACTIVE', async () => {
      const calls = recordWrites()
      renderScreen(<CreditPackageListView />)

      await choose('50.000đ', 'Tạm dừng')
      expect(confirmation()).toHaveTextContent('người học sẽ không nạp được')
      await accept('Tạm dừng')

      await waitFor(() => expect(toast.success).toHaveBeenCalled())
      expect(calls).toEqual([
        {
          path: 'PUT credit-package/pkg-active/status',
          body: { status: 'INACTIVE' },
        },
      ])
    })

    it('[AC7] pausing one of two active packages has no such warning', async () => {
      answerPackages([
        ...mockAdminPackages,
        { ...mockAdminPackages[1], id: 'pkg-other', amount: 200000 },
      ])
      renderScreen(<CreditPackageListView />)

      await choose('50.000đ', 'Tạm dừng')
      expect(confirmation()).not.toHaveTextContent('không nạp được')
    })

    it('[AC7] deletes a draft after saying that it is gone for good', async () => {
      const calls = recordWrites()
      renderScreen(<CreditPackageListView />)

      await choose('30.000đ', 'Xóa bản nháp')
      expect(confirmation()).toHaveTextContent('không lấy lại được')
      await accept('Xóa gói')

      await waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith('Đã xóa gói 30.000đ'),
      )
      expect(calls).toEqual([
        { path: 'DELETE credit-package/pkg-draft', body: undefined },
      ])
    })

    it('[AC7] says why a package that is no draft any more stays', async () => {
      recordWrites({ status: 409, errorCode: ErrorCodes.CONFLICT })
      renderScreen(<CreditPackageListView />)

      await choose('30.000đ', 'Xóa bản nháp')
      await accept('Xóa gói')

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith(
          expect.stringContaining('không còn là bản nháp'),
        ),
      )
    })

    it('[AC7] sends nothing when the answer is no', async () => {
      const calls = recordWrites()
      renderScreen(<CreditPackageListView />)

      await choose('30.000đ', 'Kích hoạt')
      await accept('Để sau')

      await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
      expect(calls).toEqual([])
    })
  })
})
