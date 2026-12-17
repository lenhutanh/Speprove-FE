import { fireEvent, render, screen } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { SearchSelect } from './search-select'

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Element.prototype.scrollIntoView = vi.fn()
})

const options = [
  { id: 't1', label: 'Music' },
  { id: 't2', label: 'Travel' },
]

const renderSelect = (
  overrides: Partial<React.ComponentProps<typeof SearchSelect>> = {},
) => {
  const props = {
    id: 'topic',
    options,
    search: '',
    onSearchChange: vi.fn(),
    onSelect: vi.fn(),
    label: 'Chủ đề',
    placeholder: 'Tìm chủ đề',
    emptyText: 'Không có chủ đề',
    ...overrides,
  }
  const view = render(<SearchSelect {...props} />)
  return { ...props, ...view }
}

describe('SearchSelect', () => {
  it('is a text box: the placeholder when empty, the chosen label when set', () => {
    const first = renderSelect()
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'placeholder',
      'Tìm chủ đề',
    )
    expect(screen.getByRole('combobox')).toHaveValue('')
    first.unmount()

    renderSelect({ value: 't2' })
    expect(screen.getByRole('combobox')).toHaveValue('Travel')
  })

  it('prefers the label it is given, for a value that is not in the loaded options', () => {
    renderSelect({ value: 'gone', selectedLabel: 'Hometown' })

    expect(screen.getByRole('combobox')).toHaveValue('Hometown')
  })

  it('marks the field as required and shows its error', () => {
    renderSelect({ required: true, error: 'Vui lòng chọn chủ đề' })

    expect(screen.getByText('Vui lòng chọn chủ đề')).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true')
  })

  it('opens its suggestions on focus and reports the one picked', () => {
    const { onSelect, onSearchChange } = renderSelect()

    fireEvent.focus(screen.getByRole('combobox'))
    fireEvent.click(screen.getByText('Travel'))

    expect(onSelect).toHaveBeenCalledWith({ id: 't2', label: 'Travel' })
    expect(onSearchChange).toHaveBeenLastCalledWith('')
  })

  it('passes what is typed to the caller, which asks the server, and does not filter by itself', () => {
    const { onSearchChange } = renderSelect({ search: 'zzz' })

    fireEvent.focus(screen.getByRole('combobox'))
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'tra' } })

    expect(onSearchChange).toHaveBeenCalledWith('tra')
    expect(screen.getByText('Music')).toBeInTheDocument()
  })

  it('resets the search and closes when it loses focus', () => {
    const { onSearchChange } = renderSelect()
    const input = screen.getByRole('combobox')

    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'tra' } })
    fireEvent.blur(input)

    expect(onSearchChange).toHaveBeenLastCalledWith('')
    expect(screen.queryByText('Travel')).not.toBeInTheDocument()
  })

  it('shows a loading line, and the empty text when nothing matches', () => {
    const first = renderSelect({ options: [], isLoading: true })
    fireEvent.focus(screen.getByRole('combobox'))
    expect(screen.getByText('Đang tải...')).toBeInTheDocument()
    first.unmount()

    renderSelect({ options: [] })
    fireEvent.focus(screen.getByRole('combobox'))
    expect(screen.getByText('Không có chủ đề')).toBeInTheDocument()
  })

  it('cannot be used when it is disabled', () => {
    renderSelect({ disabled: true })

    expect(screen.getByRole('combobox')).toBeDisabled()
  })

  it('shows a clear button only when a value is chosen and a handler is given', () => {
    const onClear = vi.fn()
    const first = renderSelect({ onClear })
    expect(screen.queryByRole('button', { name: 'Bỏ chọn' })).toBeNull()
    first.unmount()

    renderSelect({ value: 't1', onClear, clearLabel: 'Bỏ lọc chủ đề' })
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ lọc chủ đề' }))

    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('offers no clear button when disabled', () => {
    renderSelect({ value: 't1', onClear: vi.fn(), disabled: true })

    expect(screen.queryByRole('button', { name: 'Bỏ chọn' })).toBeNull()
  })
})
