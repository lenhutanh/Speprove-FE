import {
  buildForecast,
  mockPracticeSummary,
  mockTopics,
} from '@/testing/fixtures/forecast'
import { server } from '@/testing/server'
import type { ForecastType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SetListView from './set-list-view'

const auth = vi.hoisted(() => ({ isAuthenticated: true }))
vi.mock('@/hooks', () => ({ useAuth: () => auth }))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})

const ok = (data: unknown) => HttpResponse.json({ success: true, data })

function openPage(forecasts: ForecastType[]) {
  server.use(
    http.get('*/v1/forecast', () => ok(forecasts)),
    http.get('*/v1/forecast-topic', () => ok(mockTopics)),
    http.get('*/v1/attempt/practice-summary', () => ok(mockPracticeSummary)),
  )
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <SetListView />
    </QueryClientProvider>,
  )
}

describe('list of sets', () => {
  beforeEach(() => {
    auth.isAuthenticated = true
  })

  it('opens with the newest set and what the learner practiced in it', async () => {
    openPage([buildForecast(3, 2025), buildForecast(2, 2026)])

    expect(
      await screen.findByText('Bạn đã luyện 2 trên 6 câu'),
    ).toBeInTheDocument()
    expect(screen.getByText('Cooking')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Mở bộ đề' })).toHaveAttribute(
      'href',
      '/forecast/quy-2-2026.f2-2026',
    )
    expect(
      screen.getByRole('link', { name: 'Mở bộ đề Quý 3, 2025' }),
    ).toHaveAttribute('href', '/forecast/quy-3-2025.f3-2025')
  })

  it('shows a guest the sets without a progress line', async () => {
    auth.isAuthenticated = false
    openPage([buildForecast(2, 2026)])

    expect(await screen.findByText('Cooking')).toBeInTheDocument()
    expect(screen.queryByText(/Bạn đã luyện/)).not.toBeInTheDocument()
    expect(screen.queryByText('Các quý trước')).not.toBeInTheDocument()
  })

  it('says when there is no set yet', async () => {
    openPage([])
    expect(await screen.findByText('Chưa có bộ đề nào')).toBeInTheDocument()
  })

  it('offers another try when the list fails', async () => {
    openPage([])
    server.use(http.get('*/v1/forecast', () => HttpResponse.error()))
    expect(
      await screen.findByRole('button', { name: 'Thử lại' }),
    ).toBeInTheDocument()
  })
})
