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
  user: null as { id: string; balance: number } | null,
  navigate: vi.fn(),
  toastError: vi.fn(),
}))

vi.mock('@/hooks', () => ({
  useAuth: () => ({ isAuthenticated: mocks.user !== null, user: mocks.user }),
  useNavigate: () => mocks.navigate,
}))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})
vi.mock('sonner', () => ({ toast: { error: mocks.toastError } }))

let created: unknown[]

function openPage() {
  server.use(
    http.post('*/v1/mock-test', async ({ request }) => {
      created.push(await request.json())
      return HttpResponse.json({ success: true, data: { id: 'mt-1' } })
    }),
  )
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <NextIntlClientProvider locale='vi' messages={messages}>
        <MockTest />
      </NextIntlClientProvider>
    </QueryClientProvider>,
  )
}

const pricesFrom = (points: (known: number) => number) =>
  http.get('*/v1/pricing', () =>
    HttpResponse.json({
      success: true,
      data: mockPricing.map((rule) => ({
        ...rule,
        points: points(rule.points),
      })),
    }),
  )

const startButton = () => screen.getByRole('button', { name: 'Vào thi' })
const chosenTest = () =>
  screen.getByRole('region', { name: /^(Part \d|Cả bài thi)$/ })

describe('MockTest', () => {
  beforeEach(() => {
    created = []
    mocks.user = { id: 'u-1', balance: 100 }
    mocks.navigate.mockReset()
    mocks.toastError.mockReset()
  })

  it('[pricing AC7] shows the prices of the API and what is left after the test', async () => {
    server.use(pricesFrom((points) => points + 1))
    mocks.user = { id: 'u-1', balance: 240 }
    openPage()

    await userEvent.click(await screen.findByRole('radio', { name: /Part 1/ }))

    await waitFor(() => expect(chosenTest()).toHaveTextContent('Chi phí41'))
    expect(chosenTest()).toHaveTextContent('Thi xong bạn còn 199')
  })

  it('[pricing AC8] shows no price and cannot start while the prices are unknown', async () => {
    server.use(
      http.get('*/v1/pricing', () =>
        HttpResponse.json({ success: false, message: 'boom' }, { status: 500 }),
      ),
    )
    openPage()

    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(chosenTest()).toHaveTextContent('Chi phí–')
    expect(startButton()).toBeDisabled()
  })

  it('starts the chosen test with a random voice and opens its room', async () => {
    mocks.user = { id: 'u-1', balance: 40 }
    openPage()
    await userEvent.click(await screen.findByRole('radio', { name: /Part 1/ }))
    await waitFor(() => expect(startButton()).toBeEnabled())

    await userEvent.click(startButton())

    await waitFor(() =>
      expect(mocks.navigate).toHaveBeenCalledWith('/mock-test/mt-1'),
    )
    expect(created).toEqual([{ type: 'mock_p1' }])
  })

  it('says how much is missing instead of starting', async () => {
    mocks.user = { id: 'u-1', balance: 30 }
    openPage()
    await waitFor(() => expect(startButton()).toBeEnabled())

    await userEvent.click(startButton())

    expect(await screen.findByRole('dialog')).toHaveTextContent('Còn thiếu 70')
    expect(created).toEqual([])
  })

  it('invites a guest to sign in and brings them back to the same test', async () => {
    mocks.user = null
    openPage()

    expect(
      await screen.findByRole('link', { name: 'Đăng nhập để thi' }),
    ).toHaveAttribute(
      'href',
      `/login?returnUrl=${encodeURIComponent('/mock-test?type=full_test')}`,
    )
    expect(screen.queryByText('Xem các lần thi trước')).not.toBeInTheDocument()
  })
})
