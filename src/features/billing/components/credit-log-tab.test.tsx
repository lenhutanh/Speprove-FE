import { mockCreditLogs } from '@/testing/handlers/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import CreditLogTab from './credit-log-tab'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/account',
}))

vi.mock('@/hooks', () => ({
  useQueryParams: () => ({
    paramsObj: { page: 1 },
    setQueryParams: vi.fn(),
  }),
}))

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe('CreditLogTab', () => {
  it('[AC2] reads data + meta and sends sortOrder=desc', async () => {
    let seenSortOrder: string | null = null
    server.use(
      http.get('*/v1/credit-log', ({ request }) => {
        seenSortOrder = new URL(request.url).searchParams.get('sortOrder')
        return HttpResponse.json({
          success: true,
          message: 'ok',
          data: mockCreditLogs,
          meta: {
            page: 1,
            limit: 10,
            total: 1,
            totalPages: 1,
            hasNext: false,
            hasPrev: false,
          },
        })
      }),
    )

    render(<CreditLogTab />, { wrapper })

    await waitFor(() => {
      expect(screen.getByText('Nạp 100 điểm')).toBeInTheDocument()
    })
    expect(screen.getByText('+100')).toBeInTheDocument()
    expect(seenSortOrder).toBe('desc')
  })
})
