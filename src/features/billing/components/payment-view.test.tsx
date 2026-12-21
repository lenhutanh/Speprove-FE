import { creditLogKeys } from '@/features/billing/credit-log.query'
import { accountKeys } from '@/queries/query-keys'
import { mockPackages, mockPayment } from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PaymentView } from './payment-view'

const qrProps = vi.hoisted(() => ({
  current: null as null | {
    onClose: () => void
    onSuccess: (points: number) => void
    onFailed: () => void
  },
}))

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('./qr-modal', () => ({
  QRModal: (props: NonNullable<typeof qrProps.current>) => {
    qrProps.current = props
    return <div data-testid='qr-modal' />
  },
}))
vi.mock('./success-dialog', () => ({
  SuccessDialog: ({ points }: { points: number }) => (
    <div data-testid='success-dialog'>{points}</div>
  ),
}))

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  render(
    <QueryClientProvider client={queryClient}>
      <PaymentView />
    </QueryClientProvider>,
  )
  return { invalidate }
}

const createButton = () => screen.getByRole('button', { name: 'create_qr' })

async function selectPackage(
  user: ReturnType<typeof userEvent.setup>,
  price: string,
) {
  await user.click(
    await screen.findByRole('button', { name: new RegExp(price) }),
  )
}

describe('PaymentView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    qrProps.current = null
  })

  it('[AC2] lists the packages from the API with the bonus label only where there is one', async () => {
    renderView()

    const first = await screen.findByRole('button', { name: /50\.000đ/ })
    const second = screen.getByRole('button', { name: /100\.000đ/ })
    expect(first).not.toHaveTextContent('%')
    expect(second).toHaveTextContent('+20%')
    expect(second).toHaveTextContent('1200')
  })

  it('[AC2] keeps the pay button off and the total at 0 until a package is chosen', async () => {
    const user = userEvent.setup()
    renderView()
    await screen.findByRole('button', { name: /50\.000đ/ })

    expect(createButton()).toBeDisabled()
    expect(screen.getByText('total_payment').parentElement).toHaveTextContent(
      '0₫',
    )

    await selectPackage(user, '100\\.000đ')

    expect(createButton()).toBeEnabled()
    expect(screen.getByText('total_payment').parentElement).toHaveTextContent(
      '100.000₫',
    )
  })

  it('[AC2] creates the payment for the chosen package and method and opens the QR', async () => {
    const user = userEvent.setup()
    let body: unknown
    server.use(
      http.post('*/v1/payment', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, data: mockPayment })
      }),
    )
    renderView()

    await selectPackage(user, '100\\.000đ')
    await user.click(createButton())

    expect(await screen.findByTestId('qr-modal')).toBeInTheDocument()
    expect(body).toEqual({
      packageId: mockPackages[1].id,
      method: 'bank_transfer',
    })
  })

  it('[AC2] shows the server message and opens no QR when the payment is refused', async () => {
    const user = userEvent.setup()
    server.use(
      http.post('*/v1/payment', () =>
        HttpResponse.json(
          { success: false, message: 'Credit package is not on sale' },
          { status: 400 },
        ),
      ),
    )
    renderView()

    await selectPackage(user, '50\\.000đ')
    await user.click(createButton())

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Credit package is not on sale'),
    )
    expect(screen.queryByTestId('qr-modal')).toBeNull()
  })

  it('[AC2] shows the generic error when the answer carries no data', async () => {
    const user = userEvent.setup()
    server.use(
      http.post('*/v1/payment', () =>
        HttpResponse.json({ success: false, data: null }),
      ),
    )
    renderView()

    await selectPackage(user, '50\\.000đ')
    await user.click(createButton())

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('generic_error'),
    )
    expect(screen.queryByTestId('qr-modal')).toBeNull()
  })

  it('[AC2] a paid payment closes the QR, refreshes the balance and the credit log and shows the credit', async () => {
    const user = userEvent.setup()
    const { invalidate } = renderView()

    await selectPackage(user, '100\\.000đ')
    await user.click(createButton())
    await screen.findByTestId('qr-modal')
    qrProps.current!.onSuccess(1200)

    expect(await screen.findByTestId('success-dialog')).toHaveTextContent(
      '1200',
    )
    await waitFor(() => expect(screen.queryByTestId('qr-modal')).toBeNull())
    const keys = invalidate.mock.calls.map(
      ([filters]) => (filters as { queryKey: readonly unknown[] }).queryKey,
    )
    expect(keys).toEqual([accountKeys.profile(), creditLogKeys.all])
  })

  it('[AC2] a failed payment shows an error and a closed QR can be opened again', async () => {
    const user = userEvent.setup()
    renderView()

    await selectPackage(user, '50\\.000đ')
    await user.click(createButton())
    await screen.findByTestId('qr-modal')
    qrProps.current!.onFailed()
    qrProps.current!.onClose()

    expect(toast.error).toHaveBeenCalledWith('payment_failed')
    await waitFor(() => expect(screen.queryByTestId('qr-modal')).toBeNull())
    await user.click(createButton())
    expect(await screen.findByTestId('qr-modal')).toBeInTheDocument()
  })

  it('[AC2] shows no package and keeps the pay button off when the list is empty', async () => {
    server.use(
      http.get('*/v1/credit-package', () =>
        HttpResponse.json({ success: true, data: [] }),
      ),
    )
    renderView()

    await waitFor(() => expect(createButton()).toBeDisabled())
    expect(screen.queryByRole('button', { name: /đ/ })).toBeNull()
  })
})
