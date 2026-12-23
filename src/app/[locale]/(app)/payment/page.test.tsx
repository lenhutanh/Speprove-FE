import { mockPayment } from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import PaymentPage from './page'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock('@/hooks', () => ({
  useNavigate: () => vi.fn(),
  useCountdown: () => ({ display: '10:00', isExpired: false }),
}))

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('PaymentPage', () => {
  it('[AC2, AC4] creates payment with package.id, opens QR modal, and passes axe', async () => {
    let submittedBody: unknown = null
    server.use(
      http.post('*/v1/payment', async ({ request }) => {
        submittedBody = await request.json()
        return HttpResponse.json({
          success: true,
          message: 'ok',
          data: mockPayment,
        })
      }),
    )

    const { container } = render(<PaymentPage />, { wrapper })

    await waitFor(() => {
      expect(screen.getByText('50.000đ')).toBeInTheDocument()
    })

    const results = await axe(container)
    expect(results.violations).toHaveLength(0)

    fireEvent.click(screen.getByText('50.000đ'))
    fireEvent.click(screen.getByRole('button', { name: /create_qr/i }))

    await waitFor(() => {
      expect(screen.getByText('dialog_title')).toBeInTheDocument()
    })
    expect(submittedBody).toEqual({
      packageId: 'pkg-1',
      method: 'bank_transfer',
    })
  })
})
