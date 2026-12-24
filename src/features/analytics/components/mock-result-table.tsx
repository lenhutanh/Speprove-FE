import { BandScore } from '@/components/shared/band-score'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { MOCK_TEST_LABEL } from '@/features/analytics/analytics.constants'
import type { MockTestStats } from '@/features/analytics/analytics.type'
import { formatNumber } from '@/utils'
import { TABLE_IN_BLOCK } from './stats-block'

const COLUMNS: DataTableColumn<MockTestStats>[] = [
  { id: 'type', header: 'Bài thi', cell: ({ type }) => MOCK_TEST_LABEL[type] },
  {
    id: 'tests',
    header: 'Số bài',
    cell: ({ tests }) => formatNumber(tests),
  },
  {
    id: 'completed',
    header: 'Hoàn thành',
    cell: ({ completed }) => formatNumber(completed),
  },
  {
    id: 'abandoned',
    header: 'Bỏ dở',
    wideOnly: true,
    cell: ({ abandoned }) => formatNumber(abandoned),
  },
  {
    id: 'failed',
    header: 'Chấm lỗi',
    wideOnly: true,
    cell: ({ failed }) => formatNumber(failed),
  },
  {
    id: 'averageBand',
    header: 'Trung bình',
    cell: ({ averageBand }) => <BandScore value={averageBand} />,
  },
]

export function MockResultTable({ rows }: { rows: MockTestStats[] }) {
  return (
    <DataTable
      columns={COLUMNS}
      data={rows}
      getRowId={({ type }) => type}
      className={TABLE_IN_BLOCK}
    />
  )
}
