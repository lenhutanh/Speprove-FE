import type { LevelTest } from '@/features/learning-path/learning-path.type'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import LevelTestAction from './level-test-action'

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  balance: 100,
  toastError: vi.fn(),
}))

vi.mock('@/hooks', () => ({
  useNavigate: () => mocks.navigate,
  useAuth: () => ({ user: { balance: mocks.balance } }),
}))
vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))
vi.mock('sonner', () => ({ toast: { error: mocks.toastError } }))

const paid: LevelTest = {
  kind: 'milestone',
  state: 'AVAILABLE',
  mockTestId: null,
  points: 50,
}

const bodies: unknown[] = []

function openAction(
  test: LevelTest,
  answer = () =>
    HttpResponse.json({ success: true, data: { mockTestId: 'm2' } }, {}),
) {
  server.use(
    http.post('*/v1/learning-path/test', async ({ request }) => {
      bodies.push(await request.json())
      return answer()
    }),
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LevelTestAction test={test} startLabel='Làm bài' />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

beforeEach(() => {
  bodies.length = 0
  mocks.balance = 100
  vi.clearAllMocks()
})

describe('LevelTestAction', () => {
  it('opens a free test at once', async () => {
    const user = openAction({ ...paid, points: 0 })

    await user.click(screen.getByRole('button', { name: 'Làm bài' }))

    await waitFor(() =>
      expect(mocks.navigate).toHaveBeenCalledWith('/mock-test/m2'),
    )
    expect(bodies).toEqual([{ kind: 'milestone', acceptedPoints: 0 }])
  })

  it('[learning-path-v2 AC28] asks before it takes the price that is shown', async () => {
    const user = openAction(paid)

    await user.click(screen.getByRole('button', { name: /Làm bài/ }))
    expect(
      await screen.findByRole('alertdialog', { name: 'Thi lại ngay?' }),
    ).toBeInTheDocument()
    expect(bodies).toEqual([])

    await user.click(screen.getByRole('button', { name: 'Thi lại' }))
    await waitFor(() =>
      expect(bodies).toEqual([{ kind: 'milestone', acceptedPoints: 50 }]),
    )
  })

  it('[learning-path-v2 AC28] leads to the payment page when the credits are not enough', async () => {
    mocks.balance = 20
    const user = openAction(paid)

    await user.click(screen.getByRole('button', { name: /Làm bài/ }))

    expect(
      await screen.findByRole('link', { name: 'Nạp thêm' }),
    ).toHaveAttribute('href', '/payment?returnUrl=%2Flearning-path')
    expect(bodies).toEqual([])
  })

  it('[learning-path-v2 AC28] says that nothing was charged when the price changed', async () => {
    const user = openAction(paid, () =>
      HttpResponse.json({ success: false }, { status: 409 }),
    )

    await user.click(screen.getByRole('button', { name: /Làm bài/ }))
    await user.click(await screen.findByRole('button', { name: 'Thi lại' }))

    await waitFor(() =>
      expect(mocks.toastError).toHaveBeenCalledWith(
        expect.stringContaining('chưa có credit nào bị trừ'),
      ),
    )
    expect(mocks.navigate).not.toHaveBeenCalled()
  })

  it('[learning-path-v2 AC33] goes back to the room for the answers to record again', () => {
    openAction({ ...paid, state: 'RETRY', mockTestId: 'm1' })

    expect(
      screen.getByRole('link', { name: 'Thu lại câu bị lỗi' }),
    ).toHaveAttribute('href', '/mock-test/m1')
  })
})
