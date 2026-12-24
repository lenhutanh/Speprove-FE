import { stubPointerApis } from '@/testing/admin-page'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { BankPickerDialog } from './bank-picker-dialog'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)

beforeAll(stubPointerApis)

type Props = ComponentProps<typeof BankPickerDialog>

const renderPicker = (props: Partial<Props> = {}) => {
  const onConfirm = vi.fn().mockResolvedValue(undefined)
  const onSearchChange = vi.fn()
  render(
    <BankPickerDialog
      open
      onOpenChange={vi.fn()}
      title='Thêm chủ đề'
      searchPlaceholder='Tìm chủ đề'
      options={[
        { id: '1', label: 'Hometown', meta: '3 câu hỏi' },
        { id: '2', label: 'Work', meta: '4 câu hỏi' },
        { id: '3', label: 'Music', disabledReason: 'Còn là bản nháp' },
      ]}
      existingIds={new Set(['1'])}
      existingLabel='Đã có trong bộ đề'
      searchValue=''
      onSearchChange={onSearchChange}
      submitLabel={(count) => (count ? `Thêm ${count} chủ đề` : 'Thêm chủ đề')}
      onConfirm={onConfirm}
      {...props}
    />,
  )
  return { onConfirm, onSearchChange }
}

describe('BankPickerDialog', () => {
  it('sends the picked items, and counts them on the button', async () => {
    const { onConfirm } = renderPicker()
    const user = userEvent.setup()

    expect(screen.getByRole('button', { name: 'Thêm chủ đề' })).toBeDisabled()
    await user.click(screen.getByText('Work'))
    await user.click(screen.getByRole('button', { name: 'Thêm 1 chủ đề' }))

    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(['2']))
  })

  it('locks what is already there and what cannot be used, with the reason', () => {
    renderPicker()

    const [existing, free, draft] = screen.getAllByRole('checkbox')
    expect(existing).toBeChecked()
    expect(existing).toBeDisabled()
    expect(screen.getByText('Đã có trong bộ đề')).toBeInTheDocument()
    expect(free).toBeEnabled()
    expect(draft).toBeDisabled()
    expect(screen.getByText('Còn là bản nháp')).toBeInTheDocument()
  })

  it('clears the search', async () => {
    const { onSearchChange } = renderPicker({ searchValue: 'Ho' })

    await userEvent.click(screen.getByRole('button', { name: 'Xóa tìm kiếm' }))

    expect(onSearchChange).toHaveBeenCalledWith('')
  })

  it('says when nothing is found, but not while it still loads', () => {
    const text = 'Không tìm thấy mục nào trong kho'
    renderPicker({ options: [], isLoading: true })
    expect(screen.queryByText(text)).not.toBeInTheDocument()

    renderPicker({ options: [] })
    expect(screen.getByText(text)).toBeInTheDocument()
  })
})
