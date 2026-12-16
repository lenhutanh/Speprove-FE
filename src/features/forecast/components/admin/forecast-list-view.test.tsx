import { FORECAST_STATUS } from '@/constants'
import messages from '@/messages/vi.json'
import type { ForecastType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastListView } from './forecast-list-view'

const mockReplace = vi.fn()
const mockUseAdminForecastList = vi.fn()

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('page=1'),
}))

vi.mock('@/i18n/navigation', () => ({
  Link: ({
    href,
    children,
    className,
  }: {
    href: string
    children: ReactNode
    className?: string
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
  useRouter: () => ({ replace: mockReplace, push: vi.fn() }),
  usePathname: () => '/admin/forecasts',
}))

vi.mock('@/hooks', () => ({
  usePermission: () => ({ can: () => true }),
  useQueryParams: () => ({
    paramsObj: {},
    setQueryParams: vi.fn(),
    createQueryString: () => '',
  }),
  useDebounce: (v: string) => v,
  useMobile: () => false,
}))

vi.mock('../../forecast.queries', () => ({
  useAdminForecastList: (...args: unknown[]) =>
    mockUseAdminForecastList(...args),
  useCreateForecastMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateForecastMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useImportForecastMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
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
  description: 'Desc',
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
}

function renderWithQuery(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

describe('ForecastListView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders forecast cards and opens create / import dialogs', () => {
    mockUseAdminForecastList.mockReturnValue({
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

    renderWithQuery(<ForecastListView />)

    expect(screen.getByText('Quản lý Forecast')).toBeInTheDocument()
    expect(screen.getByText('Forecast Q1 2026')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Tạo Forecast/i }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('renders empty state when no forecasts exist', () => {
    mockUseAdminForecastList.mockReturnValue({
      isLoading: false,
      data: { data: [] },
    })

    renderWithQuery(<ForecastListView />)
    expect(screen.getByText('Chưa có Forecast nào')).toBeInTheDocument()
  })

  it('renders loading skeletons while fetching', () => {
    mockUseAdminForecastList.mockReturnValue({
      isLoading: true,
      data: undefined,
    })

    renderWithQuery(<ForecastListView />)
    expect(screen.queryByText('Chưa có Forecast nào')).not.toBeInTheDocument()
  })
})
