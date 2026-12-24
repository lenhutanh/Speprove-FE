import { PERMISSION } from '@/constants/permission'
import type { PricingRule } from '@/features/billing/pricing.type'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockPricing } from '@/testing/fixtures/billing'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { PricingListView } from './pricing-list-view'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const useServerPrices = (initial: PricingRule[] = mockPricing) => {
  let rules = initial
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
        data: rules.find((rule) => rule.id === params.id),
      })
    }),
  )
  return updates
}

const openEdit = async (name: string) =>
  userEvent.click(
    await screen.findByRole('button', { name: `Sửa giá ${name}` }),
  )

const save = async (points: string) => {
  const field = screen.getByLabelText('Số credit mỗi lượt')
  await userEvent.clear(field)
  await userEvent.type(field, points)
  await userEvent.click(screen.getByRole('button', { name: 'Lưu giá' }))
}

describe('PricingListView', () => {
  beforeAll(stubPointerApis)
  beforeEach(() => openAdminPage([PERMISSION.PRICING.UPDATE]))

  it('[AC10] lists every price in one table, the whole test last', async () => {
    useServerPrices([...mockPricing].reverse())
    renderScreen(<PricingListView />)

    await screen.findByText('Thi thử cả bài')
    expect(
      screen
        .getAllByRole('row')
        .slice(1)
        .map((row) => row.textContent),
    ).toEqual([
      'Luyện tập Part 15',
      'Luyện tập Part 220',
      'Luyện tập Part 310',
      'Thi thử Part 140',
      'Thi thử Part 220',
      'Thi thử Part 350',
      'Thi thử cả bài100',
    ])
  })

  it('[AC10] reads the prices again after an error', async () => {
    server.use(
      http.get(
        '*/v1/pricing',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderScreen(<PricingListView />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )
    expect(await screen.findByText('Thi thử cả bài')).toBeInTheDocument()
  })

  it('[AC10] says when there is no price', async () => {
    useServerPrices([])
    renderScreen(<PricingListView />)

    expect(await screen.findByText('Chưa có mức giá nào')).toBeInTheDocument()
  })

  it('[AC10] cannot be edited without the update permission', async () => {
    openAdminPage([])
    renderScreen(<PricingListView />)

    await screen.findByText('Thi thử cả bài')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('[AC11] sends only the changed price and shows it', async () => {
    const updates = useServerPrices()
    renderScreen(<PricingListView />)

    await openEdit('Luyện tập Part 2')
    expect(screen.getByRole('button', { name: 'Lưu giá' })).toBeDisabled()
    await save('25')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(updates).toEqual([{ id: 'pr-2', body: { points: 25 } }])
    expect(toast.success).toHaveBeenCalledWith(
      'Luyện tập Part 2 giờ là 25 credit mỗi lượt',
    )
    expect(await screen.findByText('25')).toBeInTheDocument()
  })

  it.each([
    ['0', 'Số credit tối thiểu là 1'],
    ['1001', 'Số credit tối đa là 1000'],
  ])('[AC11] refuses %s and sends nothing', async (points, text) => {
    const updates = useServerPrices()
    renderScreen(<PricingListView />)

    await openEdit('Thi thử cả bài')
    await save(points)

    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(updates).toEqual([])
  })

  it('[AC11] stays open and says so when the price is not saved', async () => {
    server.use(
      http.put('*/v1/pricing/:id', () =>
        HttpResponse.json(
          { success: false, message: 'In English' },
          { status: 500 },
        ),
      ),
    )
    renderScreen(<PricingListView />)

    await openEdit('Luyện tập Part 1')
    await save('9')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Chưa lưu được giá. Bạn thử lại nhé.',
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(toast.success).not.toHaveBeenCalled()
  })
})
