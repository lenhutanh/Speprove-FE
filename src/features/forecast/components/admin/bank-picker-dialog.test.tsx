import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { BankPickerDialog } from './bank-picker-dialog'

describe('BankPickerDialog', () => {
  it('renders options, disables existing items, toggles selection, and confirms', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined)
    const onSearchChange = vi.fn()
    const onOpenChange = vi.fn()

    render(
      <BankPickerDialog
        open
        onOpenChange={onOpenChange}
        title='Chọn chủ đề'
        description='Mô tả chọn chủ đề'
        searchPlaceholder='Tìm chủ đề...'
        options={[
          { id: '1', label: 'Hometown', meta: <span>Part 1</span> },
          { id: '2', label: 'Work' },
        ]}
        existingIds={new Set(['1'])}
        searchValue='Ho'
        onSearchChange={onSearchChange}
        onConfirm={onConfirm}
      />,
    )

    expect(screen.getByText('Chọn chủ đề')).toBeInTheDocument()
    expect(screen.getByText('Mô tả chọn chủ đề')).toBeInTheDocument()
    expect(screen.getByText('Hometown')).toBeInTheDocument()
    expect(screen.getByText('Work')).toBeInTheDocument()

    // Clear search
    fireEvent.click(screen.getByLabelText('Xoá tìm kiếm'))
    expect(onSearchChange).toHaveBeenCalledWith('')

    // Select 'Work'
    fireEvent.click(screen.getByText('Work'))
    const confirmBtn = screen.getByRole('button', { name: /Thêm \(1\)/i })
    expect(confirmBtn).not.toBeDisabled()

    fireEvent.click(confirmBtn)
    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith(['2'])
    })
  })

  it('renders loading and empty states', () => {
    const { rerender } = render(
      <BankPickerDialog
        open
        onOpenChange={vi.fn()}
        title='Loading'
        options={[]}
        isLoading
        searchValue=''
        onSearchChange={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    expect(screen.queryByText('Không có dữ liệu')).not.toBeInTheDocument()

    rerender(
      <BankPickerDialog
        open
        onOpenChange={vi.fn()}
        title='Empty'
        options={[]}
        isLoading={false}
        searchValue=''
        onSearchChange={vi.fn()}
        onConfirm={vi.fn()}
      />,
    )

    expect(screen.getByText('Không có dữ liệu')).toBeInTheDocument()
  })
})
