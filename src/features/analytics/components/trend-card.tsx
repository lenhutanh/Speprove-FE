'use client'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { StatsDays } from '@/features/analytics/analytics.constants'
import type { StatsResult } from '@/features/analytics/analytics.query'
import type {
  AttemptStats,
  PaymentStats,
} from '@/features/analytics/analytics.type'
import { useState } from 'react'
import { AnswerChart, RevenueChart } from './daily-chart'
import { StatsBlock } from './stats-block'

const TREND = { REVENUE: 'revenue', ANSWERS: 'answers' } as const

interface TrendCardProps {
  days: StatsDays
  payment?: StatsResult<PaymentStats>
  attempt?: StatsResult<AttemptStats>
}

export function TrendCard({ days, payment, attempt }: TrendCardProps) {
  const [chosen, setChosen] = useState<string>(TREND.REVENUE)

  const block = {
    description: `Theo ngày, ${days} ngày gần nhất`,
    emptyText: 'Chưa có dữ liệu trong kỳ này',
    className: 'min-w-0 xl:col-span-2',
    action: payment && attempt && (
      <ToggleGroup
        type='single'
        variant='outline'
        size='sm'
        aria-label='Số liệu của biểu đồ'
        value={chosen}
        onValueChange={(value) => value && setChosen(value)}
      >
        <ToggleGroupItem value={TREND.REVENUE}>Doanh thu</ToggleGroupItem>
        <ToggleGroupItem value={TREND.ANSWERS}>Lượt trả lời</ToggleGroupItem>
      </ToggleGroup>
    ),
  }

  if (attempt && (!payment || chosen === TREND.ANSWERS)) {
    return (
      <StatsBlock
        {...block}
        title='Lượt trả lời'
        result={attempt}
        isEmpty={(data) =>
          data.days.every((day) => day.practice + day.mock === 0)
        }
      >
        {(data) => <AnswerChart days={data.days} />}
      </StatsBlock>
    )
  }

  if (!payment) return null

  return (
    <StatsBlock
      {...block}
      title='Doanh thu'
      result={payment}
      isEmpty={(data) => data.days.every((day) => day.amount === 0)}
    >
      {(data) => <RevenueChart days={data.days} />}
    </StatsBlock>
  )
}
