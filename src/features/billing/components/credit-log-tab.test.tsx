import { mockCreditLogs } from '@/testing/fixtures/billing'
import { currentQuery, openUrl } from '@/testing/mock-url'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CreditLogTab from './credit-log-tab'

vi.mock('@/hooks/use-auth', () => ({
  default: () => ({ user: { id: 'u1', balance: 95 } }),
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

const spent = {
  ...mockCreditLogs[0],
  id: 'log-2',
  type: 'minus',
  amount: 5,
  description: 'Luyện Part 1',
  refType: 'usage',
  balanceAfter: 95,
}

let queries: URLSearchParams[]

beforeEach(() => {
  queries = []
  openUrl('/account?tab=credit-log')
  server.use(
    http.get('*/v1/credit-log', ({ request }) => {
      const query = new URL(request.url).searchParams
      queries.push(query)
      return HttpResponse.json({
        success: true,
        data:
          query.get('refType') === 'refund' ? [] : [spent, ...mockCreditLogs],
      })
    }),
  )
})

describe('CreditLogTab', () => {
  it('[AC25] shows the balance and each change with what was left', async () => {
    renderScreen(<CreditLogTab />)

    expect(
      screen.getByRole('heading', { name: '95 credit' }),
    ).toBeInTheDocument()
    const [first, second] = await screen.findAllByRole('listitem')
    expect(first).toHaveTextContent(/Luyện Part 1.*còn 95-5/)
    expect(second).toHaveTextContent(/Nạp 100 điểm.*còn 100\+100/)
    expect(queries[0].get('sortOrder')).toBe('desc')
  })

  it('[AC25] filters by kind and stays in this section', async () => {
    renderScreen(<CreditLogTab />)
    await userEvent.click(screen.getByRole('tab', { name: 'Hoàn' }))

    expect(
      await screen.findByText('Chưa có giao dịch nào loại này.'),
    ).toBeInTheDocument()
    expect(currentQuery().toString()).toBe('tab=credit-log&refType=refund')

    await userEvent.click(screen.getByRole('tab', { name: 'Tất cả' }))
    await waitFor(() =>
      expect(currentQuery().toString()).toBe('tab=credit-log'),
    )
  })
})
