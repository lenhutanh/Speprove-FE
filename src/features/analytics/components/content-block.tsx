'use client'

import { BandScore } from '@/components/shared/band-score'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { ChoiceSelect } from '@/components/shared/filter-bar'
import { RowLink } from '@/components/shared/row-link'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PART_KIND, type PartKind } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import {
  CONTENT_ORDER_OPTIONS,
  CRITERION_NAME,
  MIN_SCORED,
  UNIT_LABEL,
  type ContentOrder,
} from '@/features/analytics/analytics.constants'
import type { StatsResult } from '@/features/analytics/analytics.query'
import type {
  ContentStats,
  ContentUnit,
} from '@/features/analytics/analytics.type'
import { useAnalyticsParams } from '@/features/analytics/hooks/use-analytics-params'
import { usePermission } from '@/hooks'
import route from '@/routes'
import { formatNumber } from '@/utils'
import { StatsBlock, TABLE_IN_BLOCK } from './stats-block'

const TOPIC_PAGE = {
  href: route.adminTopics,
  permission: [PERMISSION.TOPIC.VIEW, PERMISSION.QUESTION.LIST],
}
const CUE_CARD_PAGE = {
  href: route.adminQuestions,
  permission: [PERMISSION.QUESTION.VIEW, PERMISSION.QUESTION.LIST],
}

const EMPTY_TEXT: Record<ContentOrder, string> = {
  lowest: `Chưa đủ số liệu, mỗi nội dung cần ít nhất ${MIN_SCORED} lượt chấm`,
  mostUsed: 'Chưa có lượt luyện nào cho part này',
  leastUsed: 'Bộ đề này chưa có nội dung cho part này',
}

const useColumns = (part: PartKind): DataTableColumn<ContentUnit>[] => {
  const { can } = usePermission()
  const page = part === PART_KIND.ONE ? TOPIC_PAGE : CUE_CARD_PAGE
  const canOpen = can(page.permission)

  return [
    {
      id: 'name',
      header: UNIT_LABEL[part],
      cell: ({ id, name }) => {
        if (!name) return 'Nội dung đã xóa'
        return canOpen ? (
          <RowLink href={`${page.href}/${id}`}>{name}</RowLink>
        ) : (
          name
        )
      },
    },
    {
      id: 'attempts',
      header: 'Lượt luyện',
      cell: ({ attempts }) => formatNumber(attempts),
    },
    {
      id: 'weakest',
      header: 'Yếu nhất',
      wideOnly: true,
      cell: ({ weakest }) =>
        weakest &&
        `${CRITERION_NAME[weakest.criterion]} ${weakest.band.toFixed(1)}`,
    },
    {
      id: 'band',
      header: 'Trung bình',
      cell: ({ band }) => <BandScore value={band} />,
    },
  ]
}

const describeCoverage = (
  { coverage, ...lists }: ContentStats,
  order: ContentOrder,
  unit: string,
) => {
  if (!coverage) return undefined
  const { practiced, total } = coverage
  const shown = lists[order].length
  const covered = `Đã có người luyện ${formatNumber(practiced)} trên ${formatNumber(total)} ${unit} của bộ đề.`
  return shown > 0 && shown < total
    ? `${covered} Bảng hiện ${shown} ${unit} đầu.`
    : covered
}

export function ContentBlock({
  result,
}: {
  result: StatsResult<ContentStats>
}) {
  const { part, setPart, order, setOrder } = useAnalyticsParams()
  const columns = useColumns(part)
  const stats = result.data?.data

  return (
    <StatsBlock
      title='Nội dung theo từng part'
      description={
        stats && describeCoverage(stats, order, UNIT_LABEL[part].toLowerCase())
      }
      isTable
      action={
        <div className='flex flex-wrap gap-3'>
          <Tabs
            value={String(part)}
            onValueChange={(value) => setPart(Number(value) as PartKind)}
          >
            <TabsList variant='solid' aria-label='Part'>
              {Object.values(PART_KIND).map((item) => (
                <TabsTrigger key={item} value={String(item)} className='px-4'>
                  Part {item}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <ChoiceSelect
            label='Thứ tự'
            options={CONTENT_ORDER_OPTIONS}
            value={order}
            onChange={(value) => setOrder(value as ContentOrder)}
            className='w-60'
          />
        </div>
      }
      result={result}
      isEmpty={(data) => data[order].length === 0}
      emptyText={EMPTY_TEXT[order]}
    >
      {(data) => (
        <DataTable
          columns={columns}
          data={data[order]}
          className={TABLE_IN_BLOCK}
        />
      )}
    </StatsBlock>
  )
}
