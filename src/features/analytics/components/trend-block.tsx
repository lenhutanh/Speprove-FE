'use client'

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { StatsResult } from '@/features/analytics/analytics.query'
import type {
  AttemptStats,
  PaymentStats,
} from '@/features/analytics/analytics.type'
import { useState } from 'react'
import { AnswerChart, RevenueChart } from './daily-chart'
import { StatsBlock } from './stats-block'

const TREND = { REVENUE: 'revenue', ANSWERS: 'answers' } as const

interface TrendBlockProps {
  /** Left out without the permission to read it */
  payment?: StatsResult<PaymentStats>
  attempt?: StatsResult<AttemptStats>
  className?: string
}

export function TrendBlock({ payment, attempt, className }: TrendBlockProps) {
  const [chosen, setChosen] = useState<string>(TREND.REVENUE)

  const block = {
    className,
    emptyText: 'Chưa có số liệu trong những ngày này',
    action: payment && attempt && (
      <Tabs value={chosen} onValueChange={setChosen}>
        <TabsList variant='solid' aria-label='Số liệu của biểu đồ'>
          <TabsTrigger value={TREND.REVENUE}>Doanh thu</TabsTrigger>
          <TabsTrigger value={TREND.ANSWERS}>Lượt trả lời</TabsTrigger>
        </TabsList>
      </Tabs>
    ),
  }

  if (attempt && (!payment || chosen === TREND.ANSWERS)) {
    return (
      <StatsBlock
        {...block}
        title='Lượt trả lời đã chấm'
        result={attempt}
        isEmpty={({ days }) =>
          days.every(({ practice, mock }) => practice + mock === 0)
        }
      >
        {({ days }) => <AnswerChart days={days} />}
      </StatsBlock>
    )
  }

  if (!payment) return null

  return (
    <StatsBlock
      {...block}
      title='Doanh thu, nghìn đồng'
      result={payment}
      isEmpty={({ days }) => days.every(({ amount }) => amount === 0)}
    >
      {({ days }) => <RevenueChart days={days} />}
    </StatsBlock>
  )
}
