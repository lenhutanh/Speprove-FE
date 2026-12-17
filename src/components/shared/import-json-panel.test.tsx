import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { ImportJsonPanel } from './import-json-panel'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const schema = z
  .array(z.string().min(1, 'Không được để trống'))
  .min(1, 'Cần ít nhất 1 mục')
const SAMPLE = '["A?","B?"]'
const MAX_BYTES = 200

const renderDialog = (
  overrides: Partial<
    React.ComponentProps<typeof ImportJsonPanel<string[]>>
  > = {},
) => {
  const props = {
    onClose: vi.fn(),
    sample: SAMPLE,
    submitLabel: 'Nhập',
    maxBytes: MAX_BYTES,
    schema,
    summarize: (items: string[]) => <span>{items.length} câu hỏi</span>,
    onSubmit: vi.fn().mockResolvedValue('Đã tạo 2, dùng lại 0'),
    ...overrides,
  }
  render(<ImportJsonPanel {...props} />)
  return props
}

const paste = (value: string) =>
  fireEvent.change(screen.getByRole('textbox'), { target: { value } })

describe('ImportJsonPanel', () => {
  beforeEach(() => vi.clearAllMocks())

  it('keeps the import button off until the JSON is valid', () => {
    renderDialog()
    const submit = screen.getByRole('button', { name: 'Nhập' })

    expect(submit).toBeDisabled()
    paste('["A?"]')
    expect(submit).toBeEnabled()
  })

  it('fills the box with the sample', () => {
    renderDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Chèn mẫu' }))

    expect(screen.getByRole('textbox')).toHaveValue(SAMPLE)
    expect(screen.getByText('2 câu hỏi')).toBeInTheDocument()
  })

  it('shows a syntax error, and sends nothing', () => {
    const { onSubmit } = renderDialog()

    paste('["A?",')

    expect(screen.getByRole('alert')).toHaveTextContent('JSON không hợp lệ')
    expect(screen.getByRole('button', { name: 'Nhập' })).toBeDisabled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('names the item of a value that does not fit the schema', () => {
    renderDialog()

    paste('["A?",""]')

    expect(screen.getByRole('alert')).toHaveTextContent(
      'mục 2: Không được để trống',
    )
  })

  it('shows the schema message for the whole list', () => {
    renderDialog()

    paste('[]')

    expect(screen.getByRole('alert')).toHaveTextContent('Cần ít nhất 1 mục')
  })

  it('refuses a text over the byte limit before it parses it', () => {
    renderDialog()

    paste(JSON.stringify(['x'.repeat(MAX_BYTES)]))

    expect(screen.getByRole('alert')).toHaveTextContent('quá lớn')
    expect(screen.getByRole('button', { name: 'Nhập' })).toBeDisabled()
  })

  it('reads a .json file and refuses one over the limit', async () => {
    renderDialog()
    const input = screen.getByLabelText('Chọn file JSON') as HTMLInputElement

    fireEvent.change(input, {
      target: {
        files: [new File([SAMPLE], 'q.json', { type: 'application/json' })],
      },
    })
    await waitFor(() => expect(screen.getByRole('textbox')).toHaveValue(SAMPLE))

    fireEvent.change(input, {
      target: { files: [new File(['x'.repeat(MAX_BYTES + 1)], 'big.json')] },
    })
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('File quá lớn'),
    )
    expect(screen.getByRole('textbox')).toHaveValue(SAMPLE)
  })

  it('sends the parsed data, then shows the report in place of the form', async () => {
    const { onSubmit, onClose } = renderDialog()
    paste('["A?","B?"]')

    fireEvent.click(screen.getByRole('button', { name: 'Nhập' }))

    await waitFor(() =>
      expect(screen.getByText('Đã tạo 2, dùng lại 0')).toBeInTheDocument(),
    )
    expect(onSubmit).toHaveBeenCalledWith(['A?', 'B?'])
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Xong' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('stays open with the text when the request fails', async () => {
    renderDialog({
      onSubmit: vi.fn().mockRejectedValue(new Error('Topic not found')),
    })
    paste('["A?"]')

    fireEvent.click(screen.getByRole('button', { name: 'Nhập' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Topic not found'),
    )
    expect(screen.getByRole('textbox')).toHaveValue('["A?"]')
    expect(screen.getByRole('button', { name: 'Nhập' })).toBeEnabled()
  })

  it('cannot be sent twice or closed while the request runs', async () => {
    let finish: (value: string) => void = () => undefined
    const onSubmit = vi.fn(
      () => new Promise<string>((resolve) => (finish = resolve)),
    )
    const { onClose } = renderDialog({ onSubmit })
    paste('["A?"]')

    fireEvent.click(screen.getByRole('button', { name: 'Nhập' }))

    expect(screen.getByRole('button', { name: 'Nhập' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Huỷ' })).toBeDisabled()
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()

    finish('Xong rồi')
    await waitFor(() =>
      expect(screen.getByText('Xong rồi')).toBeInTheDocument(),
    )
  })

  it('asks its owner to close when the admin cancels', () => {
    const { onClose } = renderDialog()
    paste('["A?"]')

    fireEvent.click(screen.getByRole('button', { name: 'Huỷ' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('shows why it cannot send and keeps the button off, even for valid JSON', () => {
    const { onSubmit } = renderDialog({ disabledReason: 'Chọn chủ đề trước.' })
    paste('["A?"]')

    expect(screen.getByText('Chọn chủ đề trước.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nhập' })).toBeDisabled()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
