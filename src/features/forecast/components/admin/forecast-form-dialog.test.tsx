import { ErrorCodes } from '@/constants'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockAdminForecast } from '@/testing/fixtures/forecast'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ForecastFormDialog,
  ForecastImportDialog,
} from './forecast-form-dialog'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(stubPointerApis)

const sent = vi.fn()
const record = async ({ request }: { request: Request }) => {
  sent(await request.json())
  return HttpResponse.json({ success: true, data: { id: 'new-id' } })
}

const paste = (value: unknown) =>
  fireEvent.change(screen.getByLabelText('Dán JSON vào đây'), {
    target: { value: JSON.stringify(value) },
  })

const file = (quarter: number, year: number) => ({
  quarter,
  year,
  part1: [{ topicName: 'Cooking', questions: ['Do you enjoy cooking?'] }],
  part23: [],
})

const renderDialog = (forecast?: typeof mockAdminForecast) => {
  const onOpenChange = vi.fn()
  const onCreated = vi.fn()
  renderScreen(
    <ForecastFormDialog
      open
      onOpenChange={onOpenChange}
      onCreated={onCreated}
      forecast={forecast}
    />,
  )
  return { onOpenChange, onCreated, user: userEvent.setup() }
}

beforeEach(() => {
  openAdminPage([])
  server.use(
    http.post('*/v1/forecast', record),
    http.post('*/v1/forecast/import', record),
    http.put('*/v1/forecast/:id', record),
  )
})

describe('ForecastFormDialog', () => {
  it('creates an empty forecast for a quarter and opens it', async () => {
    const { onCreated, user } = renderDialog()

    await user.click(screen.getByRole('combobox', { name: 'Quý' }))
    await user.click(await screen.findByRole('option', { name: /^Quý 2/ }))
    await user.clear(screen.getByLabelText('Năm'))
    await user.type(screen.getByLabelText('Năm'), '2027')
    await user.click(screen.getByRole('button', { name: 'Tạo bản nháp' }))

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith('new-id'))
    expect(sent).toHaveBeenCalledWith({ quarter: 2, year: 2027 })
    expect(toast.success).toHaveBeenCalledWith(
      'Đã tạo Quý 2, 2027, đang là bản nháp',
    )
  })

  it('says that the quarter is taken, and stays open', async () => {
    server.use(
      http.post('*/v1/forecast', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'A forecast already exists',
            errorCode: ErrorCodes.DUPLICATE_ENTRY,
          },
          { status: 409 },
        ),
      ),
    )
    const { onOpenChange, user } = renderDialog()

    await user.click(screen.getByRole('button', { name: 'Tạo bản nháp' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Quý này đã có bộ đề rồi.',
    )
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('creates a whole forecast from JSON and opens it', async () => {
    const { onCreated, user } = renderDialog()

    await user.click(screen.getByRole('tab', { name: 'Nhập từ JSON' }))
    paste(file(3, 2026))
    expect(screen.getByText('1 chủ đề, 0 cue card')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tạo từ JSON' }))

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith('new-id'))
    expect(sent).toHaveBeenCalledWith(file(3, 2026))
  })

  it('edits the name of a forecast, without tabs', async () => {
    const { onOpenChange, user } = renderDialog(mockAdminForecast)

    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
    await user.clear(screen.getByLabelText('Tên bộ đề'))
    await user.type(screen.getByLabelText('Tên bộ đề'), 'Spring set')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(sent).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Spring set', quarter: 1, year: 2027 }),
    )
  })
})

describe('ForecastImportDialog', () => {
  it('adds a file of the same quarter and refuses another one', async () => {
    const onOpenChange = vi.fn()
    renderScreen(
      <ForecastImportDialog
        open
        onOpenChange={onOpenChange}
        forecast={mockAdminForecast}
      />,
    )
    const submit = () => screen.getByRole('button', { name: 'Nhập thêm' })

    paste(file(2, 2027))
    expect(
      screen.getByText(/JSON này không phải của Quý 1, 2027/),
    ).toBeInTheDocument()
    expect(submit()).toBeDisabled()

    paste(file(1, 2027))
    await userEvent.click(submit())

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(sent).toHaveBeenCalledTimes(1)
  })
})
