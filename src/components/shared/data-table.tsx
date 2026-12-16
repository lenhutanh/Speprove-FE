'use client'

import { AppPagination } from '@/components/shared/pagination'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { PaginationMeta } from '@/types/api.type'
import { cn } from 'cn'
import { Inbox } from 'lucide-react'
import type { ReactNode } from 'react'

export interface DataTableColumn<TData> {
  id: string
  header: ReactNode
  cell: (row: TData, index: number) => ReactNode
  headerClassName?: string
  cellClassName?: string
}

interface DataTableProps<TData> {
  columns: DataTableColumn<TData>[]
  data: TData[]
  meta?: PaginationMeta
  isLoading?: boolean
  skeletonRows?: number
  emptyTitle?: string
  emptyDescription?: string
  onRowClick?: (row: TData) => void
  getRowId?: (row: TData, index: number) => string
}

export function DataTable<TData>({
  columns,
  data,
  meta,
  isLoading = false,
  skeletonRows = 6,
  emptyTitle = 'Không có dữ liệu',
  emptyDescription,
  onRowClick,
  getRowId,
}: DataTableProps<TData>) {
  if (isLoading) {
    return (
      <div className='border-border bg-card overflow-hidden rounded-xl border'>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.id} className={column.headerClassName}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: skeletonRows }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                {columns.map((column) => (
                  <TableCell key={column.id} className={column.cellClassName}>
                    <Skeleton className='h-5 w-full' />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <Empty className='border-border bg-card rounded-xl border'>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <Inbox className='size-5' />
          </EmptyMedia>
          <EmptyTitle>{emptyTitle}</EmptyTitle>
          {emptyDescription && (
            <EmptyDescription>{emptyDescription}</EmptyDescription>
          )}
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className='space-y-4'>
      <div className='border-border bg-card overflow-hidden rounded-xl border'>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.id} className={column.headerClassName}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => {
              const key = getRowId
                ? getRowId(row, index)
                : ((row as { id?: string }).id ?? String(index))
              return (
                <TableRow
                  key={key}
                  className={cn(
                    onRowClick && 'hover:bg-accent/50 cursor-pointer',
                  )}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((column) => (
                    <TableCell key={column.id} className={column.cellClassName}>
                      {column.cell(row, index)}
                    </TableCell>
                  ))}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <AppPagination meta={meta} />
    </div>
  )
}
