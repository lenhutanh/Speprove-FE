import {
  mockActivePath,
  mockPaceOptions,
  mockStarterPath,
} from '@/testing/fixtures/learning-path'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SurveyWizard from './survey-wizard'

const navigate = vi.fn()

vi.mock('@/hooks', () => ({ useNavigate: () => navigate }))
vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

const bodies: unknown[] = []

function mockServer(path = mockStarterPath) {
  server.use(
    http.get('*/v1/learning-path/pace-options', () =>
      HttpResponse.json({ success: true, data: mockPaceOptions }),
    ),
    http.put('*/v1/learning-path/goal', async ({ request }) => {
      bodies.push(await request.json())
      return HttpResponse.json({ success: true, data: path })
    }),
  )
}

function renderWizard(
  profile: { targetBand?: number | null; examDate?: string | null } = {},
) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SurveyWizard profile={profile} nextHref='/learning-path' />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

const press = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('button', { name }))

describe('SurveyWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    bodies.length = 0
  })

  it('[AC3] sends the defaults when the learner presses "Tiếp tục" five times', async () => {
    mockServer()
    const user = renderWizard()

    for (let i = 0; i < 5; i++) await press(user, 'Tiếp tục')

    await waitFor(() =>
      expect(bodies).toEqual([
        {
          targetBand: 6.5,
          examDate: null,
          studyDays: [1, 3, 5],
          pace: 'NORMAL',
        },
      ]),
    )
  })

  it('[AC5] offers the free test when the level is unknown', async () => {
    mockServer()
    const user = renderWizard()
    for (let i = 0; i < 5; i++) await press(user, 'Tiếp tục')

    expect(
      await screen.findByRole('button', { name: 'Đo trình độ ngay' }),
    ).toBeEnabled()
    expect(screen.getByRole('link', { name: 'Để sau' })).toHaveAttribute(
      'href',
      '/learning-path',
    )
    expect(navigate).not.toHaveBeenCalled()
  })

  it('[AC3][AC5] suggests one band above the entered one and opens the path', async () => {
    mockServer(mockActivePath)
    const user = renderWizard()

    await user.click(screen.getByRole('radio', { name: 'Mình biết rồi' }))
    for (let i = 0; i < 4; i++) await press(user, 'Tiếp tục')
    await press(user, 'Xem lộ trình của mình')

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/learning-path', {
        replace: true,
      }),
    )
    expect(bodies).toEqual([
      expect.objectContaining({ speakingBand: 5, targetBand: 6 }),
    ])
  })

  it('[AC3] starts from the goal in the profile, without an exam date in the past', async () => {
    mockServer()
    const user = renderWizard({ targetBand: 7, examDate: '2020-01-01' })
    for (let i = 0; i < 5; i++) await press(user, 'Tiếp tục')

    await waitFor(() =>
      expect(bodies).toEqual([
        expect.objectContaining({ targetBand: 7, examDate: null }),
      ]),
    )
  })

  it('[AC3] waits for the date of a learner who says they have one', async () => {
    const user = renderWizard()
    await press(user, 'Tiếp tục')
    await press(user, 'Tiếp tục')

    await user.click(
      screen.getByRole('radio', { name: 'Mình có ngày thi rồi' }),
    )

    expect(screen.getByRole('button', { name: 'Tiếp tục' })).toBeDisabled()
  })

  it('[AC3] keeps at least three study days', async () => {
    const user = renderWizard()
    for (let i = 0; i < 3; i++) await press(user, 'Tiếp tục')

    await press(user, 'Thứ Hai')
    expect(screen.getByRole('button', { name: 'Thứ Hai' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await press(user, 'Thứ Ba')
    await press(user, 'Thứ Hai')

    expect(screen.getByRole('button', { name: 'Thứ Hai' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('status')).toHaveTextContent('Đang chọn 3 ngày')
  })

  it('[AC47, learning-path-v2 AC39] shows the minutes and weeks that the server counts, and no credits', async () => {
    mockServer()
    const user = renderWizard()
    for (let i = 0; i < 4; i++) await press(user, 'Tiếp tục')

    expect(
      await screen.findByText(
        '30 phút mỗi buổi, lên nửa band mất khoảng 10 tuần',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /credit/ })).toBeNull()
  })

  it('[learning-path-v2 AC37] says before saving that the target does not fit, and takes the one that does', async () => {
    mockServer(mockActivePath)
    server.use(
      http.get('*/v1/learning-path/pace-options', ({ request }) => {
        const query = new URL(request.url).searchParams
        const isTight =
          query.get('examDate') === '2099-03-01' && query.get('target') === '7'
        return HttpResponse.json({
          success: true,
          data: mockPaceOptions.map((option) => ({
            ...option,
            byDays: {
              3: {
                ...option.byDays[3],
                fits: !isTight,
                reachableBand: isTight ? 5.5 : null,
              },
            },
          })),
        })
      }),
    )
    const user = renderWizard({ targetBand: 7, examDate: '2099-03-01' })
    await user.click(screen.getByRole('radio', { name: 'Mình biết rồi' }))
    for (let i = 0; i < 4; i++) await press(user, 'Tiếp tục')

    await user.click(
      await screen.findByRole('button', { name: 'Đặt mục tiêu 5.5' }),
    )
    await waitFor(() => expect(screen.queryByText(/hơi gấp/)).toBeNull())
    await press(user, 'Xem lộ trình của mình')

    await waitFor(() =>
      expect(bodies).toEqual([
        expect.objectContaining({ targetBand: 5.5, examDate: '2099-03-01' }),
      ]),
    )
  })

  it('stays on the last question when the answers could not be saved', async () => {
    mockServer()
    server.use(
      http.put('*/v1/learning-path/goal', () =>
        HttpResponse.json({ success: false }, { status: 500 }),
      ),
    )
    const user = renderWizard()
    for (let i = 0; i < 5; i++) await press(user, 'Tiếp tục')

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Tiếp tục' })).toBeEnabled(),
    )
    expect(screen.getByText('Câu 5 trên 5')).toBeInTheDocument()
  })
})
