import {
  buildForecast,
  mockCueCards,
  mockPart3,
  mockPracticeSummary,
  mockTopicQuestions,
  mockTopics,
} from '@/testing/fixtures/forecast'
import { currentQuery, openUrl } from '@/testing/mock-url'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SetView from './set-view'

const auth = vi.hoisted(() => ({ isAuthenticated: true }))
vi.mock('@/hooks', async () => ({
  useAuth: () => auth,
  useQueryParams: (await import('@/hooks/use-query-params')).default,
  useValidatedSearchParams: (
    await import('@/hooks/use-validated-search-params')
  ).default,
}))
vi.mock('next/navigation', async () => ({
  useParams: () => ({ forecastSlug: 'quy-3-2026.f1' }),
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

function openPage(query = '') {
  openUrl(`/?${query}`)
  server.use(
    http.get('*/v1/forecast/f1', () => ok(buildForecast(3, 2026))),
    http.get('*/v1/forecast-topic', () => ok(mockTopics)),
    http.get('*/v1/forecast-question', ({ request }) => {
      const { searchParams } = new URL(request.url)
      const topic = searchParams.get('forecastTopicId')
      if (topic) return ok(mockTopicQuestions[topic])
      return ok(searchParams.get('part') === '2' ? mockCueCards : mockPart3)
    }),
    http.get('*/v1/pricing', () =>
      ok(
        [5, 20, 10].map((points, index) => ({
          id: String(index),
          type: 'PRACTICE',
          part: index + 1,
          points,
        })),
      ),
    ),
    http.get('*/v1/attempt/practice-summary', () => ok(mockPracticeSummary)),
  )
  render(
    <NextIntlClientProvider locale='vi' messages={{}} onError={() => {}}>
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <SetView />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
  return userEvent.setup()
}

const topic = (name: RegExp) => screen.findByRole('button', { name })
const detail = (name: string) => screen.findByRole('region', { name })

describe('a question set', () => {
  beforeEach(() => {
    auth.isAuthenticated = true
  })

  it('[AC10] shows what was practiced and the best band of each question', async () => {
    openPage()

    expect(await topic(/Cooking/)).toHaveTextContent('1/2')
    expect(await topic(/Weather/)).toHaveTextContent('1/1')
    const cooking = within(await detail('Cooking'))
    expect(
      await cooking.findByRole('link', {
        name: 'Luyện lại: Do you enjoy cooking?',
      }),
    ).toBeInTheDocument()
    expect(cooking.getByRole('img', { name: /^Band 5.5/ })).toBeInTheDocument()
    expect(
      cooking.getByRole('link', { name: 'Luyện: Who cooks in your home?' }),
    ).toHaveAttribute(
      'href',
      '/forecast/quy-3-2026.f1/practice/link-Who cooks in your home?',
    )
    expect(
      await cooking.findByRole('img', { name: '5 credit' }),
    ).toBeInTheDocument()
  })

  it('opens another topic and keeps it in the address', async () => {
    const user = openPage()
    await user.click(await topic(/Weather/))

    expect(await detail('Weather')).toBeInTheDocument()
    expect(currentQuery().get('unit')).toBe('link-Weather')
    await user.click(screen.getByRole('button', { name: 'Danh sách chủ đề' }))
    expect(currentQuery().has('unit')).toBe(false)
  })

  it('[AC10] keeps only the questions not practiced yet', async () => {
    const user = openPage()
    await user.click(
      await screen.findByRole('checkbox', { name: 'Chỉ hiện câu chưa luyện' }),
    )

    expect(await screen.findByText('Còn 1 câu chưa luyện')).toBeInTheDocument()
    expect(screen.queryByText('Do you enjoy cooking?')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Weather/ }),
    ).not.toBeInTheDocument()
  })

  it('finds a topic by its name', async () => {
    const user = openPage()
    await topic(/Cooking/)
    await user.type(screen.getByRole('textbox', { name: 'Tìm chủ đề' }), 'wea')

    await waitFor(() =>
      expect(
        screen.queryByRole('button', { name: /Cooking/ }),
      ).not.toBeInTheDocument(),
    )
    expect(await detail('Weather')).toBeInTheDocument()
  })

  it('shows a cue card with its hints and Part 3 questions', async () => {
    openPage('part=2')
    const card = within(await detail('Describe a quiet place'))

    expect(card.getByText('Where it is')).toBeInTheDocument()
    expect(
      card.getByRole('link', { name: /Luyện cue card này/ }),
    ).toHaveAttribute(
      'href',
      '/forecast/quy-3-2026.f1/practice/link-Describe a quiet place',
    )
    expect(
      await card.findByText('Are cities getting noisier?'),
    ).toBeInTheDocument()
  })

  it('filters cue cards by kind', async () => {
    openPage('part=2&category=PERSON')
    expect(await detail('Describe a person you admire')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /quiet place/ }),
    ).not.toBeInTheDocument()
  })

  it('says when no cue card is of that kind', async () => {
    openPage('part=2&category=EVENT')
    expect(
      await screen.findByText(
        'Không có cue card nào khớp với lựa chọn của bạn.',
      ),
    ).toBeInTheDocument()
  })

  it('gives a guest the questions without marks', async () => {
    auth.isAuthenticated = false
    openPage()

    expect(await screen.findByText('Do you enjoy cooking?')).toBeInTheDocument()
    expect(screen.queryByText(/Cao nhất/)).not.toBeInTheDocument()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })
})
