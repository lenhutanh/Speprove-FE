import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import {
  mockAdminPayments,
  mockPaymentSummary,
} from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import type { ComponentProps } from 'react'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PaymentListView } from './payment-list-view'

const permissions = new Set<string>()
let urlParams: Record<string, string> = {}
const setQueryParams = vi.fn()

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => false }))

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (permission?: string) => !permission || permissions.has(permission),
  }),
  useQueryParams: () => ({
    paramsObj: urlParams,
    setQueryParams,
    createQueryString: () => '',
  }),
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  Link: (props: ComponentProps<'a'>) => <a {...props} />,
}))
vi.mock('@/components/shared/scrollable-tabs-list', async () => {
  const { TabsList } = await import('@/components/ui/tabs')
  return { ScrollableTabsList: TabsList }
})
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

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <PaymentListView />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

async function openDetail(orderCode: number) {
  const user = userEvent.setup()
  await user.click(await screen.findByText(String(orderCode)))
  return { user, dialog: within(await screen.findByRole('dialog')) }
}

describe('PaymentListView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    permissions.clear()
    permissions.add(PERMISSION.PAYMENT.UPDATE)
    urlParams = {}
  })

  it('lists the payments with their account, and the count of each status', async () => {
    usePayments()
    renderView()

    expect(await screen.findByText('Nguyen An')).toBeInTheDocument()
    expect(screen.getByText('Không còn tài khoản')).toBeInTheDocument()
    expect(screen.getAllByText('50.000đ')).toHaveLength(2)
    expect(
      await screen.findByRole('tab', { name: 'Tất cả 172' }),
    ).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Tất cả 172',
      'Thành công 128',
      'Đang chờ 3',
      'Đã hủy 12',
      'Hết hạn 29',
    ])
  })

  it('puts the chosen status in the address and sends what the address holds', async () => {
    urlParams = { status: 'expired', search: 'an', page: '2' }
    let url: URL | undefined
    usePayments([], (requested) => (url = requested))
    renderView()

    expect(
      await screen.findByText('Không có giao dịch phù hợp'),
    ).toBeInTheDocument()
    expect(Object.fromEntries(url!.searchParams)).toEqual({
      status: 'expired',
      search: 'an',
      page: '2',
      limit: '12',
    })

    const user = userEvent.setup()
    await user.click(screen.getByRole('tab', { name: /Đang chờ/ }))
    expect(setQueryParams).toHaveBeenCalledWith(
      { status: 'pending' },
      { replace: true },
    )
    await user.click(screen.getByRole('tab', { name: /Tất cả/ }))
    expect(setQueryParams).toHaveBeenLastCalledWith(
      { status: null },
      { replace: true },
    )
  })

  it('asks for nothing while the dates are in the wrong order', async () => {
    urlParams = { from: '2026-12-02', to: '2026-12-01' }
    const onList = vi.fn()
    usePayments([], onList)
    renderView()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Từ ngày phải trước hoặc bằng Đến ngày',
    )
    expect(onList).not.toHaveBeenCalled()
  })

  it('shows the empty state, a retry after an error, and what to do when the search is too broad', async () => {
    usePayments([])
    const { unmount } = renderView()
    expect(await screen.findByText('Chưa có giao dịch nào')).toBeInTheDocument()
    unmount()

    const fail = (status: number) =>
      server.use(
        http.get(
          '*/v1/payment/all',
          () => HttpResponse.json({ success: false }, { status }),
          { once: true },
        ),
      )
    usePayments()
    fail(500)
    const second = renderView()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('Nguyen An')).toBeInTheDocument()
    second.unmount()

    fail(400)
    renderView()
    expect(
      await screen.findByText(/Từ khóa khớp quá nhiều tài khoản/),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thử lại' })).toBeNull()
  })

  it.each([
    [{ from: '2026-12-01', to: '2026-12-23' }, '1/12/2026 – 23/12/2026'],
    [{ from: '2026-12-01' }, 'Từ 1/12/2026'],
    [{ to: '2026-12-23' }, 'Đến 23/12/2026'],
  ])('shows the chosen days %o and clears them', async (days, label) => {
    urlParams = days
    usePayments()
    renderView()

    await userEvent.click(screen.getByRole('button', { name: label }))
    await userEvent.click(screen.getByRole('button', { name: 'Xóa ngày' }))
    expect(setQueryParams).toHaveBeenCalledWith(
      { from: null, to: null },
      { replace: true },
    )
  })

  it('chooses the first day, then the last day', async () => {
    urlParams = { from: '2026-11-02', to: '2026-11-03' }
    usePayments()
    renderView()

    await userEvent.click(
      screen.getByRole('button', { name: '2/11/2026 – 3/11/2026' }),
    )
    const dayOf = (date: Date) =>
      document.querySelector<HTMLElement>(
        `[data-day="${date.toLocaleDateString()}"]`,
      )!

    await userEvent.click(dayOf(new Date(2026, 10, 10)))
    expect(setQueryParams).toHaveBeenLastCalledWith(
      { from: '2026-11-10', to: null },
      { replace: true },
    )
    await userEvent.click(dayOf(new Date(2026, 10, 20)))
    expect(setQueryParams).toHaveBeenLastCalledWith(
      { from: '2026-11-10', to: '2026-11-20' },
      { replace: true },
    )
  })

  describe('detail', () => {
    it('opens from the row menu too', async () => {
      const user = userEvent.setup()
      usePayments()
      renderView()

      await user.click(
        await screen.findByRole('button', {
          name: `Thao tác với đơn ${expired.orderCode}`,
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: 'Xem chi tiết' }))

      const dialog = within(await screen.findByRole('dialog'))
      expect(dialog.getByText(String(expired.orderCode))).toBeInTheDocument()
      expect(dialog.getByText('Chuyển khoản')).toBeInTheDocument()
    })

    it('shows the codes to look up, and no check on a paid payment', async () => {
      usePayments()
      renderView()
      const { dialog } = await openDetail(success.orderCode)

      expect(dialog.getByText('FT123')).toBeInTheDocument()
      expect(dialog.getByText('link-abc')).toBeInTheDocument()
      expect(
        dialog.getByRole('button', {
          name: 'Sao chép mã tham chiếu ngân hàng',
        }),
      ).toBeInTheDocument()
      expect(dialog.queryByRole('button', { name: 'Kiểm tra lại' })).toBeNull()
    })

    it('opens from a click anywhere on the row, and closes', async () => {
      const user = userEvent.setup()
      usePayments()
      renderView()

      await user.click(await screen.findByText('Nguyen An'))
      const dialog = within(await screen.findByRole('dialog'))
      expect(dialog.getByText(String(expired.orderCode))).toBeInTheDocument()

      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it.each([
      ['Sao chép mã đơn', String(success.orderCode), 'mã đơn'],
      ['Sao chép mã tham chiếu ngân hàng', 'FT123', 'mã tham chiếu ngân hàng'],
      ['Sao chép mã cổng thanh toán', 'link-abc', 'mã cổng thanh toán'],
    ])('copies %s', async (button, value, label) => {
      usePayments()
      renderView()
      const { user, dialog } = await openDetail(success.orderCode)

      await user.click(dialog.getByRole('button', { name: button }))
      expect(await navigator.clipboard.readText()).toBe(value)
      expect(toast.success).toHaveBeenCalledWith(`Đã sao chép ${label}`)
    })

    it('says so when a code cannot be copied', async () => {
      usePayments()
      renderView()
      const { user, dialog } = await openDetail(success.orderCode)
      vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(
        new Error('denied'),
      )

      await user.click(dialog.getByRole('button', { name: 'Sao chép mã đơn' }))
      expect(toast.error).toHaveBeenCalledWith('Không thể sao chép')
    })

    it('hides the check without PAYMENT:UPDATE', async () => {
      permissions.delete(PERMISSION.PAYMENT.UPDATE)
      usePayments()
      renderView()
      const { dialog } = await openDetail(expired.orderCode)

      expect(dialog.queryByRole('button', { name: 'Kiểm tra lại' })).toBeNull()
    })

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
      renderView()
      const { user, dialog } = await openDetail(expired.orderCode)
      await user.click(dialog.getByRole('button', { name: 'Kiểm tra lại' }))

      expect(
        await dialog.findByText('Đã cộng 575 credit cho tài khoản'),
      ).toBeInTheDocument()
      expect(dialog.getByText('Thành công')).toBeInTheDocument()
      expect(dialog.queryByRole('button', { name: 'Kiểm tra lại' })).toBeNull()
      await vi.waitFor(() => expect(onList).toHaveBeenCalledTimes(2))
    })

    it.each([
      [
        'closed',
        { status: 'canceled' },
        0,
        'Giao dịch đã hủy hoặc hết hạn, đã cập nhật trạng thái',
      ],
      [
        'unchanged',
        {},
        0,
        'Cổng thanh toán chưa ghi nhận tiền cho giao dịch này',
      ],
      ['unchanged', {}, 20000, 'Chuyển thiếu: đã nhận 20.000đ / 50.000đ'],
      [
        'unchanged',
        { status: 'success' },
        50000,
        'Giao dịch đã được cộng credit trước đó',
      ],
    ])(
      'explains the result %s %o with %i received',
      async (result, change, amountPaid, text) => {
        usePayments()
        useRecheck(
          recheckAnswer({
            payment: { ...expired, ...change },
            result,
            provider: { status: 'pending', amountPaid },
          }),
        )
        renderView()
        const { user, dialog } = await openDetail(expired.orderCode)
        await user.click(dialog.getByRole('button', { name: 'Kiểm tra lại' }))

        expect(await dialog.findByRole('alert')).toHaveTextContent(text)
      },
    )

    it.each([
      [502, 'Không kết nối được cổng thanh toán, thử lại sau'],
      [504, 'Không kết nối được cổng thanh toán, thử lại sau'],
      [403, 'Không thể kiểm tra giao dịch, thử lại sau'],
    ])('says so when the check answers %i', async (status, text) => {
      usePayments()
      useRecheck(() => HttpResponse.json({ success: false }, { status }))
      renderView()
      const { user, dialog } = await openDetail(expired.orderCode)
      await user.click(dialog.getByRole('button', { name: 'Kiểm tra lại' }))

      expect(await dialog.findByRole('alert')).toHaveTextContent(text)
      expect(dialog.getByRole('button', { name: 'Kiểm tra lại' })).toBeEnabled()
    })
  })
})
