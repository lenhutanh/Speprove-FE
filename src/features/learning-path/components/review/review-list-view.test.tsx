import type { ReviewItem } from '@/features/learning-path/learning-path.type'
import { buildReviewItem } from '@/testing/fixtures/learning-path'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import ReviewListView from './review-list-view'

vi.mock('@/hooks', () => ({
  useQueryParams: () => ({ createQueryString: () => '' }),
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

function openList(items: ReviewItem[] | null) {
  server.use(
    http.get('*/v1/learning-path/review', () =>
      items
        ? HttpResponse.json({
            success: true,
            data: items,
            meta: { page: 1, totalPages: 1, hasNext: false, hasPrev: false },
          })
        : HttpResponse.json({ success: false }, { status: 500 }),
    ),
  )
}

const renderList = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <ReviewListView />
    </QueryClientProvider>,
  )

describe('ReviewListView', () => {
  it('[learning-path-v2 AC52] lists every question to repeat', async () => {
    openList([buildReviewItem('q-1'), buildReviewItem('q-2')])
    renderList()

    expect(
      await screen.findAllByRole('link', { name: 'Luyện lại' }),
    ).toHaveLength(2)
  })

  it('[learning-path-v2 AC52] keeps the score but no button for a question that left the forecast', async () => {
    const item = buildReviewItem('q-1')
    openList([{ ...item, question: { ...item.question, forecastSlug: null } }])
    renderList()

    expect(await screen.findByText(/lần gần nhất 4\.5/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Luyện lại' })).toBeNull()
  })

  it('[learning-path-v2 AC52] says that nothing has to be repeated', async () => {
    openList([])
    renderList()

    expect(
      await screen.findByText('Không có câu nào cần ôn'),
    ).toBeInTheDocument()
  })

  it('can be loaded again after an error', async () => {
    openList(null)
    renderList()
    const retry = await screen.findByRole('button', { name: 'Thử lại' })
    openList([])
    await userEvent.click(retry)

    expect(
      await screen.findByText('Không có câu nào cần ôn'),
    ).toBeInTheDocument()
  })
})
