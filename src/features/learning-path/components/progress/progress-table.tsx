import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  CRITERIA,
  CRITERION_LABELS,
} from '@/features/learning-path/learning-path.constants'
import type {
  Progress,
  ProgressWeek,
} from '@/features/learning-path/learning-path.type'

interface Row {
  label: string
  pick: (week: ProgressWeek) => number | null | undefined
  recent?: number | null
  digits: number
}

export default function ProgressTable({
  weeks,
  recent,
}: Pick<Progress, 'weeks' | 'recent'>) {
  const rows: Row[] = [
    ...CRITERIA.map((criterion) => ({
      label: CRITERION_LABELS[criterion],
      pick: (week: ProgressWeek) => week.criteria?.[criterion],
      recent: recent?.criteria[criterion],
      digits: 1,
    })),
    {
      label: 'Số từ mỗi phút',
      pick: (week) => week.speechRateWpm,
      digits: 0,
    },
    {
      label: 'Lần ngắt mỗi phút',
      pick: (week) => week.pausesPerMinute,
      digits: 0,
    },
  ]
  const format = (value: number | null | undefined, digits: number) =>
    value == null ? '–' : value.toFixed(digits)

  return (
    <Table className='text-[15px]'>
      <TableHeader>
        <TableRow>
          <TableHead scope='col'>Theo tuần</TableHead>
          {weeks.map(({ number }) => (
            <TableHead key={number} scope='col' className='text-right'>
              {number}
            </TableHead>
          ))}
          {recent && (
            <TableHead scope='col' className='text-right'>
              {recent.answers} câu gần nhất
            </TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ label, pick, recent: average, digits }) => (
          <TableRow key={label}>
            <TableHead scope='row'>{label}</TableHead>
            {weeks.map((week) => (
              <TableCell key={week.number} className='text-right tabular-nums'>
                {format(pick(week), digits)}
              </TableCell>
            ))}
            {recent && (
              <TableCell className='text-right font-semibold tabular-nums'>
                {format(average, digits)}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
