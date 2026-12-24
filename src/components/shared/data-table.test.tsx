import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DataTable, type DataTableColumn } from './data-table'

const setQueryParams = vi.hoisted(() => vi.fn())
const params = vi.hoisted(() => ({ current: {} as Record<string, string> }))
const push = vi.hoisted(() => vi.fn())

vi.mock('@/hooks', () => ({
  useQueryParams: () => ({
    paramsObj: params.current,
    setQueryParams,
    createQueryString: ({ page }: { page: number }) => `?page=${page}`,
  }),
}))
vi.mock('@/i18n/navigation', () => ({ useRouter: () => ({ push }) }))

interface Row {
  id: string
  name: string
}

const columns: DataTableColumn<Row>[] = [
  { id: 'name', header: 'Chủ đề', cell: (row) => row.name },
  {
    id: 'note',
    header: 'Ghi chú',
    wideOnly: true,
    cell: (row) => `Của ${row.name}`,
  },
]
const rows: Row[] = [
  { id: '1', name: 'Cooking' },
  { id: '2', name: 'Music' },
]
const meta = { page: 1, limit: 2, total: 5, totalPages: 3 }

describe('DataTable', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    params.current = {}
  })

  it('names each row with its first column and leaves wide columns out on a phone', () => {
    render(<DataTable columns={columns} data={rows} />)

    expect(
      screen.getByRole('rowheader', { name: 'Cooking' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: 'Của Music' })).toHaveClass(
      'hidden',
      'md:table-cell',
    )
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('turns the page in the address', async () => {
    render(
      <DataTable
        columns={columns}
        data={rows}
        meta={{ ...meta, hasPrev: false, hasNext: true }}
      />,
    )
    const pager = within(screen.getByRole('navigation', { name: 'Phân trang' }))

    expect(pager.getByText('Trang 1 trên 3')).toBeInTheDocument()
    expect(pager.getByRole('button', { name: 'Trang trước' })).toBeDisabled()
    await userEvent.click(pager.getByRole('button', { name: 'Trang sau' }))

    expect(push).toHaveBeenCalledWith('?page=2', { scroll: false })
  })

  it('offers the first action when the list has nothing yet', () => {
    render(
      <DataTable
        columns={columns}
        data={[]}
        noun='chủ đề'
        filterKeys={['search']}
        emptyAction={<button type='button'>Thêm chủ đề</button>}
      />,
    )

    expect(screen.getByText('Chưa có chủ đề nào')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Thêm chủ đề' }),
    ).toBeInTheDocument()
  })

  it('clears the filters when they match nothing', async () => {
    params.current = { search: 'gardening' }
    render(
      <DataTable
        columns={columns}
        data={[]}
        noun='chủ đề'
        filterKeys={['search', 'status']}
      />,
    )

    expect(screen.getByText('Không có chủ đề phù hợp')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }))

    expect(setQueryParams).toHaveBeenCalledWith(
      { search: null, status: null },
      { replace: true },
    )
  })

  it('offers to try again when the list did not load', async () => {
    const onRetry = vi.fn()
    render(<DataTable columns={columns} data={[]} isError onRetry={onRetry} />)

    await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }))

    expect(onRetry).toHaveBeenCalled()
  })
})
