'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { TablePager } from '@/components/shared/pagination'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useQueryParams } from '@/hooks'
import type { PaginationMeta } from '@/types/api.type'
import { cn } from 'cn'
import { Inbox, RotateCw, Search, WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'

export interface DataTableColumn<TData> {
  id: string
  header: ReactNode
  cell: (row: TData, index: number) => ReactNode
  /** Left out on a phone, where only the name, the status and the actions fit */
  wideOnly?: boolean
  headerClassName?: string
  cellClassName?: string
}

const ACTIONS_COLUMN_ID = 'actions'
const WIDE_ONLY_CLASS = 'hidden md:table-cell'
const HEAD_CLASS =
  'text-muted-foreground h-auto px-2 py-3 font-semibold md:px-3.5'
const CELL_CLASS = 'px-2 py-3 whitespace-normal md:px-3.5'

interface DataTableProps<TData> {
  columns: DataTableColumn<TData>[]
  data: TData[]
  meta?: PaginationMeta
  onPageChange?: (page: number) => void
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
  skeletonRows?: number
  /** What a row is, in lower case, for the texts of an empty table */
  noun?: string
  /** The filters of this list in the address, so an empty result can clear them */
  filterKeys?: readonly string[]
  emptyIcon?: ReactNode
  emptyTitle?: string
  emptyDescription?: ReactNode
  emptyAction?: ReactNode
  /** Above the table, in the same card */
  toolbar?: ReactNode
  onRowClick?: (row: TData) => void
  isRowSelected?: (row: TData) => boolean
  getRowId?: (row: TData, index: number) => string
}

/** The one table of the admin pages. The first column names the row. */
export function DataTable<TData>({
  columns,
  data,
  meta,
  onPageChange,
  isLoading = false,
  isError = false,
  onRetry,
  skeletonRows = 6,
  noun = 'dữ liệu',
  filterKeys = [],
  emptyIcon = <Inbox />,
  emptyTitle = `Chưa có ${noun} nào`,
  emptyDescription,
  emptyAction,
  toolbar,
  onRowClick,
  isRowSelected,
  getRowId,
}: DataTableProps<TData>) {
  const { paramsObj, setQueryParams } = useQueryParams()

  if (isError) {
    return (
      <EmptyState
        icon={<WifiOff />}
        title='Chưa tải được danh sách'
        description='Mạng có thể đang chậm. Bạn thử lại nhé.'
        action={
          onRetry && (
            <Button variant='outline' size='touch' onClick={onRetry}>
              <RotateCw />
              Thử lại
            </Button>
          )
        }
        className='border-solid'
      />
    )
  }

  if (!isLoading && data.length === 0) {
    const isFiltered = filterKeys.some((key) => paramsObj[key])
    return isFiltered ? (
      <EmptyState
        icon={<Search />}
        title={`Không có ${noun} phù hợp`}
        description='Thử từ khóa khác hoặc bỏ bớt bộ lọc.'
        action={
          <Button
            variant='outline'
            size='touch'
            onClick={() =>
              setQueryParams(
                Object.fromEntries(filterKeys.map((key) => [key, null])),
                { replace: true },
              )
            }
          >
            Xóa bộ lọc
          </Button>
        }
        className='border-solid'
      />
    ) : (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        className='border-solid'
      />
    )
  }

  return (
    <div className='border-border bg-card overflow-hidden rounded-xl border'>
      {toolbar}
      <Table className='text-[15px] leading-5.5' aria-busy={isLoading}>
        <TableHeader>
          <TableRow className='hover:bg-transparent'>
            {columns.map((column) => (
              <TableHead
                key={column.id}
                className={cn(
                  HEAD_CLASS,
                  column.wideOnly && WIDE_ONLY_CLASS,
                  column.id === ACTIONS_COLUMN_ID && 'w-16',
                  column.headerClassName,
                )}
              >
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: skeletonRows }, (_, rowIndex) => (
                <TableRow key={rowIndex} className='hover:bg-transparent'>
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      className={cn(
                        CELL_CLASS,
                        column.wideOnly && WIDE_ONLY_CLASS,
                      )}
                    >
                      <Skeleton
                        className={
                          column.id === ACTIONS_COLUMN_ID
                            ? 'size-11 rounded-xl'
                            : 'h-5 w-3/4'
                        }
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : data.map((row, index) => (
                <TableRow
                  key={
                    getRowId?.(row, index) ??
                    (row as { id?: string }).id ??
                    index
                  }
                  data-state={isRowSelected?.(row) ? 'selected' : undefined}
                  className={
                    onRowClick ? 'cursor-pointer' : 'hover:bg-transparent'
                  }
                  onClick={onRowClick && (() => onRowClick(row))}
                >
                  {columns.map((column, columnIndex) => {
                    const className = cn(
                      CELL_CLASS,
                      column.wideOnly && WIDE_ONLY_CLASS,
                      column.id === ACTIONS_COLUMN_ID && 'text-right',
                      column.cellClassName,
                    )
                    return columnIndex === 0 ? (
                      <TableHead
                        key={column.id}
                        scope='row'
                        className={cn('h-auto font-semibold', className)}
                      >
                        {column.cell(row, index)}
                      </TableHead>
                    ) : (
                      <TableCell key={column.id} className={className}>
                        {column.cell(row, index)}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
        </TableBody>
      </Table>
      <TablePager meta={meta} onPageChange={onPageChange} />
    </div>
  )
}
