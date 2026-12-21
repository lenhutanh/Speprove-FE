import { PRICING_PERMISSION } from '@/features/billing/pricing.constants'
import type { PricingRule } from '@/features/billing/pricing.type'
import { mockPricing } from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PricingListView } from './pricing-list-view'

const permissions = new Set<string>()

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (permission?: string | readonly string[]) =>
      !permission || permissions.has(String(permission)),
  }),
  useQueryParams: () => ({ createQueryString: () => '' }),
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <PricingListView />
    </QueryClientProvider>,
  )
}

const openEdit = async (title: string) => {
  await userEvent.click(
    await screen.findByRole('button', { name: `Chỉnh sửa giá ${title}` }),
  )
}

const useServerPrices = (initial: PricingRule[] = mockPricing) => {
  let rules = initial.map((rule) => ({ ...rule }))
  const updates: { id: string; body: unknown }[] = []
  server.use(
    http.get('*/v1/pricing', () =>
      HttpResponse.json({ success: true, data: rules }),
    ),
    http.put('*/v1/pricing/:id', async ({ params, request }) => {
      const body = (await request.json()) as { points: number }
      updates.push({ id: String(params.id), body })
      rules = rules.map((rule) =>
        rule.id === params.id ? { ...rule, points: body.points } : rule,
      )
      return HttpResponse.json({
        success: true,
        message: 'Update pricing successfully',
        data: rules.find((rule) => rule.id === params.id),
      })
    }),
  )
  return updates
}

describe('PricingListView', () => {
  beforeEach(() => {
    permissions.clear()
    permissions.add(PRICING_PERMISSION.UPDATE)
    vi.mocked(toast.success).mockClear()
    vi.mocked(toast.error).mockClear()
  })

  it('[AC10] shows no price while loading', () => {
    renderView()

    expect(screen.getByRole('heading', { name: 'Bảng giá' })).toBeVisible()
    expect(screen.queryByRole('button', { name: /Chỉnh sửa giá/ })).toBeNull()
  })

  it('[AC10] lists the rules in two tables with the whole-test row', async () => {
    renderView()

    expect(
      await screen.findByRole('heading', { name: 'Luyện tập' }),
    ).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Mock test' })).toBeVisible()
    expect(screen.getAllByRole('table')).toHaveLength(2)
    await screen.findByText('Cả bài')

    const rows = screen
      .getAllByRole('row')
      .filter((row) => within(row).queryAllByRole('cell').length > 0)
    expect(rows).toHaveLength(7)
    expect(
      rows.filter((row) => within(row).queryByText(/^Part \d$/)),
    ).toHaveLength(6)
    const whole = screen.getByRole('row', { name: /Cả bài/ })
    expect(within(whole).getByText('100')).toBeVisible()
  })

  it('[AC10] shows an error with a retry that loads the list', async () => {
    server.use(
      http.get(
        '*/v1/pricing',
        () =>
          HttpResponse.json(
            { success: false, message: 'boom' },
            { status: 500 },
          ),
        { once: true },
      ),
    )
    renderView()

    expect(await screen.findByText('Không tải được bảng giá')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }))

    expect(
      await screen.findByRole('heading', { name: 'Luyện tập' }),
    ).toBeVisible()
  })

  it('[AC10] hides the edit buttons without the update permission', async () => {
    permissions.clear()
    renderView()

    await screen.findByRole('heading', { name: 'Luyện tập' })
    expect(screen.queryByRole('button', { name: /Chỉnh sửa giá/ })).toBeNull()
  })

  it('[AC11] edits a price, sends only that rule and shows the new price', async () => {
    const updates = useServerPrices()
    renderView()
    await openEdit('Luyện tập, Part 2')

    const input = screen.getByLabelText(/Số credit/)
    expect(screen.getByRole('button', { name: 'Lưu thay đổi' })).toBeDisabled()
    await userEvent.clear(input)
    await userEvent.type(input, '25')
    await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(updates).toEqual([{ id: 'pr-2', body: { points: 25 } }]),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(toast.success).toHaveBeenCalled()
    const row = screen.getByRole('row', { name: /Part 2.*25/ })
    expect(within(row).getByText('25')).toBeVisible()
  })

  it('[AC11] refuses a value out of bounds and sends nothing', async () => {
    const updates = useServerPrices()
    renderView()
    await openEdit('Mock test, Cả bài')

    const input = screen.getByLabelText(/Số credit/)
    await userEvent.clear(input)
    await userEvent.type(input, '0')
    await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    expect(await screen.findByText('Số credit tối thiểu là 1')).toBeVisible()
    await userEvent.clear(input)
    await userEvent.type(input, '1001')
    await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))
    expect(await screen.findByText('Số credit tối đa là 1000')).toBeVisible()
    expect(updates).toHaveLength(0)
  })

  it('[AC11] keeps the dialog open and shows the error when the request fails', async () => {
    server.use(
      http.put('*/v1/pricing/:id', () =>
        HttpResponse.json(
          { success: false, message: 'Pricing rule not found' },
          { status: 404 },
        ),
      ),
    )
    renderView()
    await openEdit('Luyện tập, Part 1')

    const input = screen.getByLabelText(/Số credit/)
    await userEvent.clear(input)
    await userEvent.type(input, '9')
    await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Pricing rule not found'),
    )
    expect(screen.getByRole('dialog')).toBeVisible()
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('[AC11] closes the dialog without a request when cancelled', async () => {
    const updates = useServerPrices()
    renderView()
    await openEdit('Luyện tập, Part 3')

    await userEvent.click(screen.getByRole('button', { name: 'Huỷ' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(updates).toHaveLength(0)
  })

  it('[AC10] shows an empty table for a group with no rule', async () => {
    useServerPrices(mockPricing.filter((rule) => rule.type === 'PRACTICE'))
    renderView()

    expect(await screen.findByText('Chưa có giá nào')).toBeVisible()
    expect(screen.getAllByText('Chưa có giá nào')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Mock test' })).toBeVisible()
  })

  it('[AC10] shows an empty state in both tables when there is no rule', async () => {
    useServerPrices([])
    renderView()

    expect(await screen.findAllByText('Chưa có giá nào')).toHaveLength(2)
  })
})
