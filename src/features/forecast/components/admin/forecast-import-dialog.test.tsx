import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastImportDialog } from './forecast-import-dialog'

const mockImportMutateAsync = vi.fn()

vi.mock('../../forecast.queries', () => ({
  useImportForecastMutation: () => ({
    mutateAsync: mockImportMutateAsync,
    isPending: false,
  }),
}))

function renderWithQuery(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  )
}

describe('ForecastImportDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows syntax error for invalid JSON, loads sample JSON, and imports successfully', async () => {
    const onOpenChange = vi.fn()
    const onImported = vi.fn()
    mockImportMutateAsync.mockResolvedValue({
      message: 'Imported',
      data: { id: 'f99' },
    })

    renderWithQuery(
      <ForecastImportDialog
        open
        onOpenChange={onOpenChange}
        onImported={onImported}
      />,
    )

    const textarea = screen.getByRole('textbox')
    fireEvent.change(textarea, { target: { value: '{invalid' } })
    expect(
      screen.getByText('JSON không hợp lệ. Vui lòng kiểm tra cú pháp.'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Chèn mẫu/i }))
    expect(screen.getByText(/Part 1: 1 chủ đề/i)).toBeInTheDocument()

    // Submit import
    fireEvent.click(screen.getByRole('button', { name: 'Import Forecast' }))
    await waitFor(() => {
      expect(mockImportMutateAsync).toHaveBeenCalled()
      expect(onOpenChange).toHaveBeenCalledWith(false)
      expect(onImported).toHaveBeenCalledWith('f99')
    })
  })

  it('shows schema validation error when JSON structure is invalid', () => {
    renderWithQuery(<ForecastImportDialog open onOpenChange={vi.fn()} />)

    const textarea = screen.getByRole('textbox')
    fireEvent.change(textarea, { target: { value: '{"quarter": 9}' } })
    expect(screen.getByText(/quarter:/i)).toBeInTheDocument()
  })
})
