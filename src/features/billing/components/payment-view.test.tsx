import { SOCKET_EVENTS } from '@/constants'
import type { PaymentResponse } from '@/features/billing/payment.type'
import { buildFakeSocket } from '@/testing/fake-socket'
import { mockPackages, mockPayment } from '@/testing/fixtures/billing'
import {
  mockActivePath,
  mockPaceOptions,
} from '@/testing/fixtures/learning-path'
import { currentQuery, openUrl } from '@/testing/mock-url'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { PaymentView } from './payment-view'

const mocks = vi.hoisted(() => ({
  socket: undefined as unknown,
  env: { NEXT_PUBLIC_SUPPORT_URL: '' },
}))

vi.mock('@/components/providers/socket-provider', () => ({
  useSocket: () => ({ socket: mocks.socket, isConnected: true }),
}))
vi.mock('@/config/env', async (original) => {
  const { default: config, ...rest } =
    await original<typeof import('@/config/env')>()
  return { ...rest, default: Object.assign(mocks.env, config) }
})
vi.mock('@/hooks/use-auth', () => ({
  default: () => ({ user: { id: 'u1', balance: 25 } }),
}))
vi.mock('next/navigation', async (original) => {
  const { useMockSearchParams } = await import('@/testing/mock-url')
  return {
    ...(await original<typeof import('next/navigation')>()),
    useSearchParams: useMockSearchParams,
  }
})
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const ok = (data: unknown) => HttpResponse.json({ success: true, data })
let fake: ReturnType<typeof buildFakeSocket>
let payment: PaymentResponse

const openPage = (query = '') => {
  openUrl(`/payment${query}`)
  return renderScreen(<PaymentView />)
}

const press = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.env.NEXT_PUBLIC_SUPPORT_URL = ''
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null)
  fake = buildFakeSocket()
  mocks.socket = fake.socket
  payment = { ...mockPayment, points: 1200, amount: 100000 }
  server.use(
    http.get('*/v1/learning-path/me', () => ok(mockActivePath)),
    http.get('*/v1/learning-path/pace-options', () => ok(mockPaceOptions)),
    http.get('*/v1/payment/:id', () => ok(payment)),
  )
})

describe('choice of a package', () => {
  it('[AC25] shows what the credits are good for and passes axe', async () => {
    const { container } = openPage()

    expect(
      await screen.findByRole('radio', {
        name: /1\.200 credit.*Tặng thêm 20%/,
      }),
    ).toBeChecked()
    expect(
      await screen.findByText(
        'Đủ cho khoảng 12 tuần học 3 buổi, mỗi buổi 30 phút.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText(/còn thiếu/)).toBeInTheDocument()
    expect((await axe(container)).violations).toEqual([])
  })

  it('[AC2] creates the payment of the chosen package and keeps it in the address', async () => {
    let body: unknown
    server.use(
      http.post('*/v1/payment', async ({ request }) => {
        body = await request.json()
        return ok(mockPayment)
      }),
    )
    openPage()

    await userEvent.click(await screen.findByRole('radio', { name: /500/ }))
    await press('Tạo mã chuyển khoản')

    expect(
      await screen.findByRole('heading', { name: 'Chuyển 50.000đ' }),
    ).toBeInTheDocument()
    expect(body).toEqual({
      packageId: mockPackages[0].id,
      method: 'bank_transfer',
    })
    expect(currentQuery().get('payment')).toBe(mockPayment.id)
  })

  it('[AC2] says why the payment was refused and stays on the packages', async () => {
    server.use(
      http.post('*/v1/payment', () =>
        HttpResponse.json(
          { success: false, message: 'Gói này đã ngừng bán' },
          { status: 400 },
        ),
      ),
    )
    openPage()
    await press('Tạo mã chuyển khoản')

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Gói này đã ngừng bán'),
    )
    expect(screen.getByRole('radiogroup')).toBeInTheDocument()
  })

  it('[AC2] has nothing to pay when no package is on sale', async () => {
    server.use(http.get('*/v1/credit-package', () => ok([])))
    openPage()

    expect(
      await screen.findByText('Hiện chưa có gói nạp nào'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Tạo mã/ })).toBeNull()
  })
})

describe('a payment in progress', () => {
  it('[AC3] is still there after a reload, and shows the credits when the money arrives', async () => {
    openPage('?payment=pay-1')
    expect(
      await screen.findByRole('img', { name: 'Mã QR chuyển khoản' }),
    ).toBeInTheDocument()
    expect(screen.getByText(mockPayment.accountNumber)).toBeInTheDocument()

    payment = { ...payment, status: 'success' }
    act(() =>
      fake.receive(SOCKET_EVENTS.PAYMENT_UPDATED, { paymentId: 'other' }),
    )
    expect(screen.queryByText(/đã vào tài khoản/)).toBeNull()
    act(() =>
      fake.receive(SOCKET_EVENTS.PAYMENT_UPDATED, { paymentId: 'pay-1' }),
    )

    expect(await screen.findByText(/đã vào tài khoản/)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Học tiếp theo lộ trình' }),
    ).toHaveAttribute('href', '/learning-path')
  })

  it('[AC3] reads the payment again after the connection was lost', async () => {
    openPage('?payment=pay-1')
    await screen.findByRole('heading', { name: 'Chuyển 100.000đ' })

    payment = { ...payment, status: 'success' }
    act(() => fake.receive('connect'))

    expect(await screen.findByText(/đã vào tài khoản/)).toBeInTheDocument()
  })

  it('goes back to the page that needed the credits, never to another site', async () => {
    payment = { ...payment, status: 'success' }
    const { unmount } = openPage('?payment=pay-1&returnUrl=/mock-test/m1')
    expect(
      await screen.findByRole('link', { name: 'Làm tiếp' }),
    ).toHaveAttribute('href', '/mock-test/m1')
    unmount()

    openPage('?payment=pay-1&returnUrl=https://evil.com')
    expect(
      await screen.findByRole('link', { name: 'Học tiếp theo lộ trình' }),
    ).toHaveAttribute('href', '/learning-path')
  })

  it('makes a new code for the same package when the first one is over', async () => {
    payment = { ...payment, status: 'expired' }
    let body: unknown
    server.use(
      http.post('*/v1/payment', async ({ request }) => {
        body = await request.json()
        return ok({ ...mockPayment, id: 'pay-2' })
      }),
    )
    openPage('?payment=pay-1')
    await screen.findByRole('heading', { name: 'Mã này hết hạn rồi' })
    await screen.findByRole('button', { name: 'Tạo mã mới' })
    expect(screen.queryByRole('link', { name: 'Nhắn hỗ trợ' })).toBeNull()
    await press('Tạo mã mới')

    await waitFor(() => expect(currentQuery().get('payment')).toBe('pay-2'))
    expect(body).toMatchObject({ packageId: mockPackages[1].id })
  })

  it('shows the way to write to us only when there is one', async () => {
    mocks.env.NEXT_PUBLIC_SUPPORT_URL = 'https://m.me/speprove'
    payment = { ...payment, status: 'canceled' }
    openPage('?payment=pay-1')

    expect(
      await screen.findByRole('link', { name: 'Nhắn hỗ trợ' }),
    ).toHaveAttribute('href', 'https://m.me/speprove')
  })
})
