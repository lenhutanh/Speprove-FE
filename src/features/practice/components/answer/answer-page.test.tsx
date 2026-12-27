import type { AttemptListItem } from '@/features/practice/attempt.type'
import {
  buildAnswer,
  buildSummary,
  mockAnswerDetail,
} from '@/testing/fixtures/attempt'
import { mockActivePath } from '@/testing/fixtures/learning-path'
import { openUrl } from '@/testing/mock-url'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import AnswerPage from './answer-page'

const mocks = vi.hoisted(() => ({
  audio: { time: 0, duration: 5, canPlay: true, isPlaying: false },
  isMobile: false,
}))

vi.mock('@/hooks', () => ({ useAuth: () => ({ isAuthenticated: true }) }))
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => mocks.isMobile }))
vi.mock('@/hooks/use-audio', () => ({ useAudio: () => mocks.audio }))
vi.mock('@/components/providers/socket-provider', () => ({
  useSocket: () => ({ socket: null, isConnected: true }),
}))
vi.mock('next/navigation', async () => ({
  useParams: () => ({
    forecastSlug: 'quy-3-2026.f1',
    questionId: 'link-1',
    attemptId: 'answer-2',
  }),
  useSearchParams: (await import('@/testing/mock-url')).useMockSearchParams,
  notFound: () => {
    throw new Error('not found')
  },
}))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})

const ok = (data: unknown) => HttpResponse.json({ success: true, data })

function openPage(
  older: AttemptListItem[] = [],
  detail = mockAnswerDetail,
  url = '/?',
) {
  openUrl(url)
  server.use(
    http.get('*/v1/attempt/answer-2', () => ok(detail)),
    http.get('*/v1/attempt', () => ok([detail, ...older])),
    http.get('*/v1/attempt/:id/word-audio', () =>
      ok({ audioUrl: 'https://cdn.test/tired.mp3' }),
    ),
  )
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <AnswerPage />
    </QueryClientProvider>,
  )
}

const pick = async (criterion: RegExp) =>
  userEvent.click(await screen.findByRole('radio', { name: criterion }))

describe('AnswerPage', () => {
  beforeEach(() => {
    mocks.audio = { time: 0, duration: 5, canPlay: true, isPlaying: false }
    mocks.isMobile = false
  })

  it('[AC31] compares with the scored answer just before this one', async () => {
    openPage([
      buildAnswer('failed', {
        status: 'FAILED',
        summary: undefined,
        createdAt: '2026-12-20T05:00:00.000Z',
      }),
      buildAnswer('answer-1', { summary: buildSummary(5, { fluency: 4.5 }) }),
    ])

    expect(
      await screen.findByRole('heading', {
        name: 'Lần này hơn lần trước 0.5 band',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Trôi chảy và mạch lạc tăng nhiều nhất, từ 4.5 lên 5.5/),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('radio', { name: /Trôi chảy/ })).getByText(
        'Lần trước 4.5',
      ),
    ).toBeInTheDocument()
  })

  it.each([
    [5.5, 'Lần này bằng điểm lần trước'],
    [6, 'Lần này thấp hơn lần trước 0.5 band'],
  ])('[AC31] is honest after a band %s', async (overall, title) => {
    openPage([buildAnswer('answer-1', { summary: buildSummary(overall) })])

    expect(
      await screen.findByRole('heading', { name: title }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/tăng nhiều nhất/)).toBeNull()
  })

  it('shows a first answer without a comparison', async () => {
    openPage()

    expect(
      await screen.findByRole('heading', { name: 'Kết quả câu này' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Lần trước/)).toBeNull()
    expect(
      screen.getByRole('link', { name: 'Nói lại lần nữa' }),
    ).toHaveAttribute('href', '/forecast/quy-3-2026.f1/practice/link-1')
  })

  /** The answer of 5.5 belongs to the first task of a session, whose second one is open. */
  const openFromPath = (band: number) => {
    const [first, ...others] = mockActivePath.session!.tasks
    const path = {
      ...mockActivePath,
      level: { ...mockActivePath.level!, overall: band },
      session: {
        ...mockActivePath.session!,
        tasks: [{ ...first, done: true }, ...others],
      },
    }
    server.use(http.get('*/v1/learning-path/me', () => ok(path)))
    openPage([], undefined, `/?from=learning-path&task=${first.id}`)
    return first
  }

  it('[learning-path-v2 AC16] names one thing to improve below the learning band, with the price of a repeat', async () => {
    const task = openFromPath(6)

    expect(
      await screen.findByText('Dừng 1.2 giây sau "and".', {
        selector: '[data-slot=repeat-hint] *',
      }),
    ).toBeInTheDocument()
    const repeat = screen.getByRole('link', { name: /^Nói lại/ })
    expect(
      within(repeat).getByRole('img', { name: `${task.points} credit` }),
    ).toBeInTheDocument()
    expect(repeat).toHaveAttribute(
      'href',
      expect.stringContaining(`task=${task.id}`),
    )
    expect(
      screen.getByRole('link', { name: 'Câu tiếp theo' }),
    ).toBeInTheDocument()
  })

  it('[learning-path-v2 AC16] praises an answer that reaches the learning band', async () => {
    openFromPath(5.5)

    expect(
      await screen.findByText(/Câu này đạt band 5\.5 rồi/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Câu tiếp theo' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Nói lại lần nữa' }),
    ).toBeInTheDocument()
  })

  it('[learning-path-v2 AC16] also shows the repeat hint when opened from the review list (without a task id)', async () => {
    server.use(
      http.get('*/v1/learning-path/me', () =>
        ok({
          ...mockActivePath,
          level: { ...mockActivePath.level!, overall: 6 },
        }),
      ),
    )
    openPage([], undefined, '/?from=learning-path')

    expect(
      await screen.findByText('Dừng 1.2 giây sau "and".', {
        selector: '[data-slot=repeat-hint] *',
      }),
    ).toBeInTheDocument()
  })

  it('[learning-path-v2 AC16] suggests nothing outside the path', async () => {
    openPage()

    await screen.findByRole('heading', { name: 'Kết quả câu này' })
    expect(document.querySelector('[data-slot=repeat-hint]')).toBeNull()
  })

  it('[AC13] lights the word being heard', async () => {
    mocks.audio = { ...mocks.audio, isPlaying: true, time: 2.1 }
    openPage()

    await screen.findByRole('heading', { name: 'Bạn đã nói' })

    expect(
      [...document.querySelectorAll('[data-playing]')].map(
        (word) => word.textContent,
      ),
    ).toEqual(['noise'])
  })

  it('marks what belongs to the chosen criterion and explains it when pressed', async () => {
    openPage()

    expect(
      await screen.findByRole('button', { name: 'Dừng 1.2 giây' }),
    ).toHaveTextContent('1.2s')

    await pick(/Ngữ pháp/)
    expect(screen.queryByRole('button', { name: 'Dừng 1.2 giây' })).toBeNull()
    expect(screen.getByText('Chú ý động từ ở ngôi thứ ba.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /it\s*make/ }))
    expect(
      within(screen.getByRole('dialog')).getByText('it makes'),
    ).toBeInTheDocument()

    await pick(/Phát âm/)
    await userEvent.click(screen.getByRole('button', { name: 'tired.' }))
    const popover = screen.getByRole('dialog')
    expect(within(popover).getByText('48 trên 100')).toBeInTheDocument()
    expect(within(popover).getByText('/ˈtaɪərd/')).toBeInTheDocument()
    expect(
      within(popover).getByRole('button', { name: 'Nghe bạn đọc từ tired' }),
    ).toBeInTheDocument()
  })

  it('explains under the text on a phone, so nothing is covered', async () => {
    mocks.isMobile = true
    openPage()
    await pick(/Ngữ pháp/)

    await userEvent.click(screen.getByRole('button', { name: /it\s*make/ }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('it makes')
  })

  it('waits for an answer that is still being scored', async () => {
    openPage([], { ...mockAnswerDetail, status: 'SCORING' })

    expect(
      await screen.findByRole('heading', { name: 'Bài này đang được chấm' }),
    ).toBeInTheDocument()
  })
})
