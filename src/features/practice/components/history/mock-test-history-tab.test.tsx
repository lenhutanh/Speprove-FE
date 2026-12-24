import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { expect, it, vi } from 'vitest'
import MockTestHistoryTab from './mock-test-history-tab'

vi.mock('@/components/providers/socket-provider', () => ({
  useSocket: () => ({ socket: null }),
}))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})

const show = (tests: object[]) => {
  server.use(
    http.get('*/v1/mock-test', () =>
      HttpResponse.json({ success: true, data: tests }),
    ),
  )
  renderScreen(<MockTestHistoryTab />)
}

it('[AC25] lists every test, newest first, with its state and what to do next', async () => {
  const on = (day: number) =>
    `2027-01-${String(day).padStart(2, '0')}T03:00:00Z`
  show([
    {
      id: 'm4',
      type: 'mock_p1',
      status: 'FAILED',
      startedAt: on(2),
      refundedAt: on(2),
    },
    {
      id: 'm2',
      type: 'full_test',
      status: 'COMPLETED',
      startedAt: on(16),
      result: { overall: 5.5 },
    },
    { id: 'm1', type: 'full_test', status: 'PROCESSING', startedAt: on(17) },
    { id: 'm3', type: 'mock_p2', status: 'IN_PROGRESS', startedAt: on(9) },
  ])

  const rows = await screen.findAllByRole('listitem')
  expect(rows).toHaveLength(4)
  const [scoring, scored, open, failed] = rows
  expect(scoring).toHaveTextContent('Đang chấm')
  expect(within(scoring).queryByRole('link')).toBeNull()
  expect(scored).toHaveTextContent('5.5')
  expect(within(scored).getByRole('link', { name: 'Xem' })).toHaveAttribute(
    'href',
    '/mock-test/m2/result',
  )
  expect(within(open).getByRole('link', { name: 'Làm tiếp' })).toHaveAttribute(
    'href',
    '/mock-test/m3',
  )
  expect(failed).toHaveTextContent('Lỗi, đã hoàn')
  expect(within(failed).getByRole('link', { name: 'Thi lại' })).toHaveAttribute(
    'href',
    '/mock-test?type=mock_p1',
  )
})

it('leads a person without a test to the first one', async () => {
  show([])

  expect(await screen.findByRole('link', { name: 'Thi thử' })).toHaveAttribute(
    'href',
    '/mock-test',
  )
})
