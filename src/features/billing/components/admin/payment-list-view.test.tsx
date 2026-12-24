import { PERMISSION } from '@/constants/permission'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import {
  mockAdminPayments,
  mockPaymentSummary,
} from '@/testing/fixtures/billing'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { PaymentListView } from './payment-list-view'

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => false }))
vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const [expired, success] = mockAdminPayments

const usePayments = (data = mockAdminPayments, onList?: (url: URL) => void) =>
  server.use(
    http.get('*/v1/payment/all', ({ request }) => {
      onList?.(new URL(request.url))
      return HttpResponse.json({ success: true, data })
    }),
    http.get('*/v1/payment/summary', () =>
      HttpResponse.json({ success: true, data: mockPaymentSummary }),
    ),
  )

const useRecheck = (response: () => Response) =>
  server.use(http.post('*/v1/payment/:id/recheck', response))

const recheckAnswer = (data: object) => () =>
  HttpResponse.json({ success: true, data })

const PERMISSIONS = [PERMISSION.PAYMENT.UPDATE]

const nameOf = ({ orderCode }: { orderCode: number }) => `SP${orderCode}`

async function openDetail(payment: { orderCode: number }) {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: nameOf(payment) }))
  return { user, dialog: within(await screen.findByRole('dialog')) }
}

const statusSelect = () => screen.getByRole('combobox', { name: 'Trạng thái' })

describe('PaymentListView', () => {
  beforeAll(stubPointerApis)
  beforeEach(() => {
    openAdminPage(PERMISSIONS)
    usePayments()
  })

  it('lists the payments with their account, and counts each status', async () => {
    renderScreen(<PaymentListView />)

    expect(await screen.findByText('Nguyen An')).toBeInTheDocument()
    expect(screen.getByText('Không còn tài khoản')).toBeInTheDocument()
    expect(screen.getAllByText('50.000đ')).toHaveLength(2)

    await vi.waitFor(() =>
      expect(statusSelect()).toHaveTextContent('Mọi trạng thái (172)'),
    )
    await userEvent.click(statusSelect())
    expect(
      screen.getAllByRole('option').map((option) => option.textContent),
    ).toEqual([
      'Mọi trạng thái (172)',
      'Đang chờ (3)',
      'Thành công (128)',
      'Hết hạn (29)',
      'Đã hủy (12)',
    ])
  })

  it('names the statuses without a count when the counts cannot be read', async () => {
    server.use(
      http.get('*/v1/payment/summary', () =>
        HttpResponse.json({ success: false }, { status: 500 }),
      ),
    )
    renderScreen(<PaymentListView />)

    await screen.findByText('Nguyen An')
    expect(statusSelect()).toHaveTextContent(/^Mọi trạng thái$/)
  })

  it('sends what the address holds and puts the chosen status there', async () => {
    openAdminPage(PERMISSIONS, { status: 'expired', search: 'an', page: '2' })
    let url: URL | undefined
    usePayments([], (requested) => (url = requested))
    renderScreen(<PaymentListView />)

    expect(
      await screen.findByText('Không có giao dịch phù hợp'),
    ).toBeInTheDocument()
    expect(Object.fromEntries(url!.searchParams)).toEqual({
      status: 'expired',
      search: 'an',
      page: '2',
      limit: '12',
    })

    await userEvent.click(statusSelect())
    await userEvent.click(screen.getByRole('option', { name: /Đang chờ/ }))
    expect(adminPage.setQueryParams.mock.lastCall?.[0]).toMatchObject({
      status: 'pending',
    })
  })

  it('asks for nothing while the dates are in the wrong order', async () => {
    openAdminPage(PERMISSIONS, { from: '2026-12-02', to: '2026-12-01' })
    const onList = vi.fn()
    usePayments([], onList)
    renderScreen(<PaymentListView />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ngày bắt đầu phải trước hoặc trùng ngày kết thúc.',
    )
    expect(onList).not.toHaveBeenCalled()
  })

  it('shows the empty state', async () => {
    usePayments([])
    renderScreen(<PaymentListView />)

    expect(await screen.findByText('Chưa có giao dịch nào')).toBeInTheDocument()
  })

  const failOnce = (status: number) =>
    server.use(
      http.get(
        '*/v1/payment/all',
        () => HttpResponse.json({ success: false }, { status }),
        { once: true },
      ),
    )

  it('reads the list again after an error', async () => {
    failOnce(500)
    renderScreen(<PaymentListView />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('Nguyen An')).toBeInTheDocument()
  })

  it('says what to do when the search is too broad', async () => {
    failOnce(400)
    renderScreen(<PaymentListView />)

    expect(
      await screen.findByText('Từ khóa khớp quá nhiều tài khoản'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thử lại' })).toBeNull()
  })

  it.each([
    [{ from: '2026-12-01', to: '2026-12-23' }, '1/12/2026 – 23/12/2026'],
    [{ from: '2026-12-01' }, 'Từ 1/12/2026'],
    [{ to: '2026-12-23' }, 'Đến 23/12/2026'],
  ])('shows the chosen days %o and clears them', async (days, label) => {
    openAdminPage(PERMISSIONS, days)
    renderScreen(<PaymentListView />)

    await userEvent.click(screen.getByRole('button', { name: label }))
    await userEvent.click(screen.getByRole('button', { name: 'Xóa ngày' }))
    expect(adminPage.setQueryParams).toHaveBeenCalledWith(
      { from: null, to: null },
      { replace: true },
    )
  })

  it('chooses the first day, then the last day', async () => {
    openAdminPage(PERMISSIONS, { from: '2026-11-02', to: '2026-11-03' })
    renderScreen(<PaymentListView />)

    await userEvent.click(
      screen.getByRole('button', { name: '2/11/2026 – 3/11/2026' }),
    )
    const dayOf = (date: Date) =>
      document.querySelector<HTMLElement>(
        `[data-day="${date.toLocaleDateString()}"]`,
      )!

    await userEvent.click(dayOf(new Date(2026, 10, 10)))
    expect(adminPage.setQueryParams).toHaveBeenLastCalledWith(
      { from: '2026-11-10', to: null },
      { replace: true },
    )
    await userEvent.click(dayOf(new Date(2026, 10, 20)))
    expect(adminPage.setQueryParams).toHaveBeenLastCalledWith(
      { from: '2026-11-10', to: '2026-11-20' },
      { replace: true },
    )
  })

  describe('detail', () => {
    it('shows the codes to look up, and no check on a paid payment', async () => {
      renderScreen(<PaymentListView />)
      const { user, dialog } = await openDetail(success)

      expect(dialog.getByText(`Đơn ${nameOf(success)}`)).toBeInTheDocument()
      expect(dialog.getByText('Chuyển khoản')).toBeInTheDocument()
      expect(dialog.getByText('FT123')).toBeInTheDocument()
      expect(dialog.getByText('link-abc')).toBeInTheDocument()
      expect(dialog.queryByRole('button', { name: 'Kiểm tra lại' })).toBeNull()

      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('says what is not there yet', async () => {
      renderScreen(<PaymentListView />)
      const { dialog } = await openDetail(expired)

      expect(dialog.getByText('Chưa ghi nhận')).toBeInTheDocument()
      expect(dialog.getByText('Chưa có')).toBeInTheDocument()
      expect(
        dialog.queryByRole('button', { name: 'Sao chép mã ngân hàng' }),
      ).toBeNull()
    })

    it.each([
      ['Sao chép nội dung chuyển khoản', success.description],
      ['Sao chép mã ngân hàng', 'FT123'],
      ['Sao chép mã cổng thanh toán', 'link-abc'],
    ])('%s', async (button, value) => {
      renderScreen(<PaymentListView />)
      const { user, dialog } = await openDetail(success)

      await user.click(dialog.getByRole('button', { name: button }))
      expect(await navigator.clipboard.readText()).toBe(value)
      expect(toast.success).toHaveBeenCalledWith(`Đã sao chép ${value}`)
    })

    it('says so when a code cannot be copied', async () => {
      renderScreen(<PaymentListView />)
      const { user, dialog } = await openDetail(success)
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(
        new Error('denied'),
      )

      await user.click(
        dialog.getByRole('button', { name: 'Sao chép mã ngân hàng' }),
      )
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining('không cho sao chép'),
      )
    })

    it('hides the check without PAYMENT:UPDATE', async () => {
      openAdminPage([])
      renderScreen(<PaymentListView />)
      const { dialog } = await openDetail(expired)

      expect(dialog.queryByRole('button', { name: 'Kiểm tra lại' })).toBeNull()
    })

    const check = async () => {
      const { user, dialog } = await openDetail(expired)
      expect(dialog.getByRole('alert')).toHaveTextContent(
        'Kiểm tra lại sẽ hỏi cổng thanh toán',
      )
      await user.click(dialog.getByRole('button', { name: 'Kiểm tra lại' }))
      return { user, dialog }
    }

    it('says the credit was granted, shows the new status and refreshes the list', async () => {
      const onList = vi.fn()
      usePayments(mockAdminPayments, onList)
      useRecheck(
        recheckAnswer({
          payment: { ...expired, status: 'success' },
          result: 'settled',
          provider: { status: 'paid', amountPaid: 50000 },
        }),
      )
      renderScreen(<PaymentListView />)
      const { user, dialog } = await check()

      await vi.waitFor(() =>
        expect(dialog.getByRole('alert')).toHaveTextContent(
          'Tiền đã tới. Đã cộng 575 cho Nguyen An.',
        ),
      )
      expect(dialog.getByText('Thành công')).toBeInTheDocument()
      expect(dialog.queryByRole('button', { name: 'Kiểm tra lại' })).toBeNull()
      await vi.waitFor(() => expect(onList).toHaveBeenCalledTimes(2))

      await user.click(dialog.getByRole('button', { name: 'Xong' }))
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it.each([
      ['closed', { status: 'canceled' }, 0, 'Đơn này đã hủy hoặc hết hạn.'],
      ['unchanged', {}, 0, 'Cổng thanh toán chưa nhận được tiền cho đơn này.'],
      ['unchanged', {}, 20000, 'mới nhận 20.000đ trên 50.000đ'],
      [
        'unchanged',
        { status: 'success' },
        50000,
        'Đơn này đã được cộng credit từ trước.',
      ],
    ])(
      'explains the result %s %o with %i received',
      async (result, change, amountPaid, text) => {
        useRecheck(
          recheckAnswer({
            payment: { ...expired, ...change },
            result,
            provider: { status: 'pending', amountPaid },
          }),
        )
        renderScreen(<PaymentListView />)
        const { dialog } = await check()

        await vi.waitFor(() =>
          expect(dialog.getByRole('alert')).toHaveTextContent(text),
        )
      },
    )

    it.each([
      [502, 'Chưa kết nối được cổng thanh toán.'],
      [504, 'Chưa kết nối được cổng thanh toán.'],
      [403, 'Chưa kiểm tra được đơn này.'],
    ])('says so when the check answers %i', async (status, text) => {
      useRecheck(() => HttpResponse.json({ success: false }, { status }))
      renderScreen(<PaymentListView />)
      const { dialog } = await check()

      await vi.waitFor(() =>
        expect(dialog.getByRole('alert')).toHaveTextContent(text),
      )
      expect(dialog.getByRole('button', { name: 'Kiểm tra lại' })).toBeEnabled()
    })
  })
})
