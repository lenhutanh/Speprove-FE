import messages from '@/messages/vi.json'
import { mockPricing } from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import MockTest from './mock-test'

const mocks = vi.hoisted(() => ({
  balance: 100,
  navigate: vi.fn(),
  createMockTest: vi.fn(),
  toastError: vi.fn(),
}))

vi.mock('@/hooks', () => ({
  useAuth: () => ({
    isAuthenticated: true,
    user: { id: 'u-1', balance: mocks.balance },
  }),
  useNavigate: () => mocks.navigate,
}))
vi.mock('@/i18n/navigation', () => ({ usePathname: () => '/mock-test' }))
vi.mock('@/store', () => ({
  useAppLoadingStore: () => ({
    withLoading: (promise: Promise<unknown>) => promise,
  }),
}))
vi.mock('@/features/practice/mock-test.query', () => ({
  useCreateMockTestMutation: () => ({
    mutateAsync: mocks.createMockTest,
    isPending: false,
  }),
}))
vi.mock('sonner', () => ({ toast: { error: mocks.toastError } }))
vi.mock('@/components/shared/scrollable-tabs-list', async () => {
  const { TabsList } = await import('@/components/ui/tabs')
  return {
    ScrollableTabsList: ({ children }: { children: React.ReactNode }) => (
      <TabsList>{children}</TabsList>
    ),
  }
})

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider locale='vi' messages={messages}>
        <MockTest />
      </NextIntlClientProvider>
    </QueryClientProvider>,
  )
}

const startButton = () =>
  screen.getByRole('button', { name: 'Bắt đầu thi thử' })
const costCard = () => screen.getByText('Chi phí').closest('div') as HTMLElement

const pricingWith = (
  override: (rule: (typeof mockPricing)[number]) => number,
) =>
  http.get('*/v1/pricing', () =>
    HttpResponse.json({
      success: true,
      data: mockPricing.map((rule) => ({ ...rule, points: override(rule) })),
    }),
  )

describe('MockTest price', () => {
  beforeEach(() => {
    mocks.balance = 100
    mocks.navigate.mockReset()
    mocks.createMockTest.mockReset()
    mocks.toastError.mockReset()
  })

  it('[AC7] shows the price of the selected part from the API', async () => {
    renderPage()

    await waitFor(() => expect(costCard()).toHaveTextContent('40'))

    await userEvent.click(screen.getByRole('tab', { name: 'Full Test' }))
    expect(costCard()).toHaveTextContent('100')
  })

  it('[AC7] follows the price the API answers, not a value in the code', async () => {
    server.use(pricingWith((rule) => rule.points + 1))

    renderPage()

    await waitFor(() => expect(costCard()).toHaveTextContent('41'))
  })

  it('[AC8] shows no price, not even zero, and disables the start button while loading', () => {
    renderPage()

    expect(costCard()).not.toHaveTextContent('0')
    expect(costCard()).toHaveTextContent('—')
    expect(startButton()).toBeDisabled()
  })

  it('[AC8] keeps the start button disabled when the request fails', async () => {
    server.use(
      http.get('*/v1/pricing', () =>
        HttpResponse.json({ success: false, message: 'boom' }, { status: 500 }),
      ),
    )

    renderPage()

    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(costCard()).toHaveTextContent('—')
    expect(startButton()).toBeDisabled()
  })

  it('[AC7] compares the balance with the price from the API', async () => {
    mocks.balance = 30
    renderPage()
    await waitFor(() => expect(startButton()).toBeEnabled())

    await userEvent.click(startButton())
    await userEvent.click(screen.getByRole('button', { name: 'Vào thi ngay' }))

    expect(mocks.toastError).toHaveBeenCalledWith(
      'Số dư không đủ! Vui lòng nạp thêm',
    )
    expect(mocks.createMockTest).not.toHaveBeenCalled()
  })

  it('[AC7] starts the test when the balance covers the price from the API', async () => {
    mocks.balance = 40
    mocks.createMockTest.mockResolvedValue({
      success: true,
      data: { id: 'mt-1' },
    })
    renderPage()
    await waitFor(() => expect(startButton()).toBeEnabled())

    await userEvent.click(startButton())
    await userEvent.click(screen.getByRole('button', { name: 'Vào thi ngay' }))

    await waitFor(() =>
      expect(mocks.createMockTest).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'mock_p1' }),
      ),
    )
    expect(mocks.toastError).not.toHaveBeenCalled()
  })
})
