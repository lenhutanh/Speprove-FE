import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { MOCK_TEST_LABEL } from '@/features/analytics/analytics.constants'
import type { MockTestStats } from '@/features/analytics/analytics.type'
import { formatShare } from '@/features/analytics/analytics.util'
import { formatNumber } from '@/utils'
import { cn } from 'cn'

const shareOf = (count: number, total: number) =>
  formatShare(total === 0 ? null : count / total)

export function MockResultTable({ rows }: { rows: MockTestStats[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Loại bài</TableHead>
          <TableHead className='text-right'>Số bài</TableHead>
          <TableHead className='text-right'>Hoàn thành</TableHead>
          <TableHead className='text-right'>Bỏ dở</TableHead>
          <TableHead className='text-right'>Chấm lỗi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className='tabular-nums'>
        {rows.map(({ type, tests, completed, abandoned, failed }) => {
          const total = completed + abandoned + failed

          return (
            <TableRow key={type}>
              <TableCell className='font-medium'>
                {MOCK_TEST_LABEL[type]}
              </TableCell>
              <TableCell className='text-right'>
                {formatNumber(tests)}
              </TableCell>
              <TableCell
                className={cn(
                  'text-right',
                  completed > 0
                    ? 'font-medium text-emerald-600 dark:text-emerald-400'
                    : 'text-muted-foreground',
                )}
              >
                {shareOf(completed, total)}
              </TableCell>
              <TableCell
                className={cn(
                  'text-right',
                  abandoned > 0
                    ? 'font-medium text-amber-600 dark:text-amber-400'
                    : 'text-muted-foreground',
                )}
              >
                {shareOf(abandoned, total)}
              </TableCell>
              <TableCell
                className={cn(
                  'text-right',
                  failed > 0
                    ? 'text-destructive font-medium'
                    : 'text-muted-foreground',
                )}
              >
                {shareOf(failed, total)}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
