import {
  BreadcrumbLabelProvider,
  useBreadcrumbLabelValue,
} from '@/components/layout/breadcrumb-label'
import { FORECAST_STATUS } from '@/constants'
import type { ForecastType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastDetailView } from './forecast-detail-view'

const mockReplace = vi.fn()
const mockUseAdminForecastDetail = vi.fn()
const mockSetStatusMutateAsync = vi.fn()
const mockDeleteMutateAsync = vi.fn()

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
  useRouter: () => ({ replace: mockReplace }),
}))

vi.mock('@/hooks', () => ({
  usePermission: () => ({ can: () => true }),
  useDebounce: (v: string) => v,
  useMobile: () => false,
}))

vi.mock('@/queries/file.query', () => ({
  useUploadFileMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
}))

vi.mock('../../forecast.queries', () => ({
  useAdminForecastDetail: (...args: unknown[]) =>
    mockUseAdminForecastDetail(...args),
  useSetForecastStatusMutation: () => ({
    mutateAsync: mockSetStatusMutateAsync,
    isPending: false,
  }),
  useDeleteForecastMutation: () => ({
    mutateAsync: mockDeleteMutateAsync,
    isPending: false,
  }),
  useCreateForecastMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateForecastMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useImportForecastMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useImportForecastTopicsMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useImportForecastQuestionsMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

vi.mock('./forecast-part1-panel', () => ({
  ForecastPart1Panel: ({ forecastId }: { forecastId: string }) => (
    <div>Part1Panel:{forecastId}</div>
  ),
}))

vi.mock('./forecast-part23-panel', () => ({
  ForecastPart23Panel: ({ forecastId }: { forecastId: string }) => (
    <div>Part23Panel:{forecastId}</div>
  ),
}))

const sampleForecast: ForecastType = {
  id: 'f1',
  name: 'Forecast Q1 2026',
  slug: 'forecast-q1-2026',
  quarter: 1,
  year: 2026,
  status: FORECAST_STATUS.DRAFT,
  validFrom: '2026-01-01T00:00:00.000Z',
  validTo: '2026-03-31T00:00:00.000Z',
  thumbnail: null,
  description: 'Sample desc',
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
}

function renderWithQuery(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  )
}

describe('ForecastDetailView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders loading skeleton and not-found fallback', () => {
    mockUseAdminForecastDetail.mockReturnValue({
      isLoading: true,
      data: undefined,
    })
    const { rerender } = renderWithQuery(<ForecastDetailView forecastId='f1' />)
    expect(
      screen.queryByText('Không tìm thấy Forecast.'),
    ).not.toBeInTheDocument()

    mockUseAdminForecastDetail.mockReturnValue({
      isLoading: false,
      data: { data: undefined },
    })
    rerender(
      <QueryClientProvider client={new QueryClient()}>
        <ForecastDetailView forecastId='f1' />
      </QueryClientProvider>,
    )
    expect(screen.getByText('Không tìm thấy Forecast.')).toBeInTheDocument()
  })

  it('gives the name of the forecast to the breadcrumb, and says so when it is missing', () => {
    function Crumb() {
      return <span data-testid='crumb'>{useBreadcrumbLabelValue()}</span>
    }
    const view = (forecast?: ForecastType) => {
      mockUseAdminForecastDetail.mockReturnValue({
        isLoading: false,
        data: { data: forecast },
      })
      return (
        <QueryClientProvider client={new QueryClient()}>
          <BreadcrumbLabelProvider>
            <Crumb />
            <ForecastDetailView forecastId='f1' />
          </BreadcrumbLabelProvider>
        </QueryClientProvider>
      )
    }

    const first = render(view(sampleForecast))
    expect(screen.getByTestId('crumb')).toHaveTextContent(sampleForecast.name)
    first.unmount()

    render(view(undefined))
    expect(screen.getByTestId('crumb')).toHaveTextContent(
      'Không tìm thấy Forecast',
    )
  })

  it('renders forecast detail, triggers status transition, and deletes forecast', async () => {
    mockUseAdminForecastDetail.mockReturnValue({
      isLoading: false,
      data: { data: sampleForecast },
    })
    mockSetStatusMutateAsync.mockResolvedValue({ message: 'Published!' })
    mockDeleteMutateAsync.mockResolvedValue({ message: 'Deleted!' })

    renderWithQuery(<ForecastDetailView forecastId='f1' />)

    expect(screen.getByText('Forecast Q1 2026')).toBeInTheDocument()
    expect(screen.getByText('Part1Panel:f1')).toBeInTheDocument()

    // Status transition (DRAFT -> PUBLISHED)
    fireEvent.click(screen.getByRole('button', { name: /Xuất bản/i }))
    await waitFor(() => {
      expect(mockSetStatusMutateAsync).toHaveBeenCalledWith({
        id: 'f1',
        body: { status: FORECAST_STATUS.PUBLISHED },
      })
    })

    // Open delete confirm dialog and confirm
    fireEvent.click(screen.getByRole('button', { name: /Xoá/i }))
    const confirmDelete = screen.getByRole('button', { name: 'Xoá Forecast' })
    fireEvent.click(confirmDelete)

    await waitFor(() => {
      expect(mockDeleteMutateAsync).toHaveBeenCalledWith('f1')
      expect(mockReplace).toHaveBeenCalledWith('/admin/forecasts')
    })
  })
})
