import { FORECAST_STATUS } from '@/constants'
import type { ForecastType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastFormDialog } from './forecast-form-dialog'

const mockCreateMutateAsync = vi.fn()
const mockUpdateMutateAsync = vi.fn()

vi.mock('@/hooks', () => ({
  useMobile: () => false,
}))

vi.mock('@/queries/file.query', () => ({
  useUploadFileMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
}))

vi.mock('../../forecast.queries', () => ({
  useCreateForecastMutation: () => ({
    mutateAsync: mockCreateMutateAsync,
    isPending: false,
  }),
  useUpdateForecastMutation: () => ({
    mutateAsync: mockUpdateMutateAsync,
    isPending: false,
  }),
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
  description: 'Initial desc',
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

describe('ForecastFormDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('submits create forecast form', async () => {
    const onOpenChange = vi.fn()
    mockCreateMutateAsync.mockResolvedValue({ message: 'Created' })

    renderWithQuery(<ForecastFormDialog open onOpenChange={onOpenChange} />)

    expect(screen.getByText('Tạo Forecast mới')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Tạo Forecast' }))

    await waitFor(() => {
      expect(mockCreateMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          quarter: 1,
          year: new Date().getFullYear(),
        }),
      )
      expect(onOpenChange).toHaveBeenCalledWith(false)
    })
  })

  it('submits update forecast form when editing', async () => {
    const onOpenChange = vi.fn()
    mockUpdateMutateAsync.mockResolvedValue({ message: 'Updated' })

    renderWithQuery(
      <ForecastFormDialog
        open
        onOpenChange={onOpenChange}
        forecast={sampleForecast}
      />,
    )

    expect(screen.getByText('Chỉnh sửa Forecast')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() => {
      expect(mockUpdateMutateAsync).toHaveBeenCalledWith({
        id: 'f1',
        body: expect.objectContaining({
          name: 'Forecast Q1 2026',
          quarter: 1,
          year: 2026,
        }),
      })
      expect(onOpenChange).toHaveBeenCalledWith(false)
    })
  })
})
