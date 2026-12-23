import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import { mockAdminAccounts } from '@/testing/fixtures/account'
import { mockAdminCreditLogs } from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import type { ComponentProps } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AccountDetailView } from './account-detail-view'

const permissions = new Set<string>()
let urlParams: Record<string, string> = {}
const setQueryParams = vi.fn()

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

const [learner] = mockAdminAccounts

const useLearner = (onLedger?: (url: URL) => void) =>
  server.use(
    http.get('*/v1/account/:id', () =>
      HttpResponse.json({ success: true, data: learner }),
    ),
    http.get('*/v1/credit-log/all', ({ request }) => {
      onLedger?.(new URL(request.url))
      return HttpResponse.json({ success: true, data: mockAdminCreditLogs })
    }),
  )

const failAccount = (status: number) =>
  server.use(
    http.get(
      '*/v1/account/:id',
      () => HttpResponse.json({ success: false }, { status }),
      { once: true },
    ),
  )

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <AccountDetailView accountId='acc-learner' />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

const rowOf = (text: string) =>
  within(screen.getByRole('row', { name: new RegExp(text) }))

describe('AccountDetailView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    permissions.clear()
    permissions.add(PERMISSION.ACCOUNT.VIEW)
    permissions.add(PERMISSION.CREDIT_LOG.LIST)
    permissions.add(PERMISSION.PAYMENT.LIST)
    urlParams = {}
  })

  it('shows the learner, and opens the payments of that email', async () => {
    useLearner()
    renderView()

    expect(
      await screen.findByRole('heading', { name: 'Nguyen An' }),
    ).toBeInTheDocument()
    expect(screen.getByText('120 credit')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Xem giao dịch' })).toHaveAttribute(
      'href',
      '/admin/payments?search=an%40example.com',
    )
  })

  it('says for each change how much, why and who', async () => {
    useLearner()
    renderView()
    await screen.findByText('Nạp 575 điểm')

    const topUp = rowOf('Nạp 575 điểm')
    expect(topUp.getByText('+575')).toBeInTheDocument()
    expect(topUp.getByText('675')).toBeInTheDocument()
    expect(topUp.getByRole('link', { name: 'Le Minh' })).toHaveAttribute(
      'href',
      '/admin/accounts/acc-me',
    )
    expect(
      topUp.getByRole('link', { name: '176600000000002' }),
    ).toHaveAttribute('href', '/admin/payments?search=176600000000002')
    expect(rowOf('Quà tặng').getByText('Hệ thống')).toBeInTheDocument()
    expect(rowOf('Luyện tập').getByText('-5')).toBeInTheDocument()
    expect(rowOf('Luyện tập').getByText('Tài khoản đã xóa')).toBeInTheDocument()
  })

  it('asks for the ledger of this learner with the filters of the address', async () => {
    urlParams = { search: 'nạp', refType: 'payment', page: '2' }
    let url: URL | undefined
    useLearner((requested) => (url = requested))
    renderView()

    await screen.findByText('Nạp 575 điểm')
    expect(Object.fromEntries(url!.searchParams)).toEqual({
      userId: 'acc-learner',
      search: 'nạp',
      refType: 'payment',
      page: '2',
      limit: '12',
    })
  })

  it('hides the ledger and the links to payments without their permissions', async () => {
    permissions.clear()
    const onLedger = vi.fn()
    useLearner(onLedger)
    renderView()

    await screen.findByRole('heading', { name: 'Nguyen An' })
    expect(screen.queryByText('Lịch sử credit')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Xem giao dịch' })).toBeNull()
    expect(onLedger).not.toHaveBeenCalled()
  })

  it.each([404, 422])('says the account is not found on %i', async (status) => {
    failAccount(status)
    renderView()
    expect(
      await screen.findByText('Không tìm thấy tài khoản'),
    ).toBeInTheDocument()
  })

  it('offers a retry when the account cannot be loaded', async () => {
    useLearner()
    failAccount(500)
    renderView()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )
    expect(
      await screen.findByRole('heading', { name: 'Nguyen An' }),
    ).toBeInTheDocument()
  })
})
