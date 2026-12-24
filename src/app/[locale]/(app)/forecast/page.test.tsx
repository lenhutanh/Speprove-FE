import { FORECAST_STATUS } from '@/constants'
import messages from '@/messages/vi.json'
import type { ForecastType } from '@/types'
import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ForecastPage from './page'

const mockUseForecastListQuery = vi.fn()

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('page=1'),
}))

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/forecast',
}))

vi.mock('@/hooks', () => ({
  useQueryParams: () => ({
    paramsObj: {},
    setQueryParams: vi.fn(),
    createQueryString: () => '',
  }),
  useValidatedSearchParams: () => ({
    params: {
      limit: 12,
      page: 1,
      search: '',
      year: undefined,
      sortOrder: 'desc',
    },
  }),
  useDebounce: (v: string) => v,
}))

vi.mock('@/queries', () => ({
  useForecastListQuery: (...args: unknown[]) =>
    mockUseForecastListQuery(...args),
}))

const sampleForecast: ForecastType = {
  id: 'f1',
  name: 'Forecast Q1 2026',
  slug: 'forecast-q1-2026',
  quarter: 1,
  year: 2026,
  status: FORECAST_STATUS.PUBLISHED,
  validFrom: '2026-01-01T00:00:00.000Z',
  validTo: '2026-03-31T00:00:00.000Z',
  thumbnail: null,
  description: '',
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
}

function renderPage() {
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <ForecastPage />
    </NextIntlClientProvider>,
  )
}

describe('ForecastPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders forecast list when data is available', () => {
    mockUseForecastListQuery.mockReturnValue({
      isLoading: false,
      data: {
        data: [sampleForecast],
        meta: {
          page: 1,
          limit: 12,
          total: 1,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
      },
    })

    renderPage()
    expect(screen.getByText('Forecast Q1 2026')).toBeInTheDocument()
  })

  it('renders empty state and loading state', () => {
    mockUseForecastListQuery.mockReturnValue({
      isLoading: false,
      data: { data: [] },
    })

    const { rerender } = renderPage()
    expect(
      screen.getByText(messages.forecast.no_forecasts_yet),
    ).toBeInTheDocument()

    mockUseForecastListQuery.mockReturnValue({
      isLoading: true,
      data: undefined,
    })
    rerender(
      <NextIntlClientProvider locale='vi' messages={messages}>
        <ForecastPage />
      </NextIntlClientProvider>,
    )
    expect(
      screen.queryByText(messages.forecast.no_forecasts_yet),
    ).not.toBeInTheDocument()
  })
})
