'use client'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { AnswerDay, RevenueDay } from '@/features/analytics/analytics.type'
import {
  formatInUnit,
  type MoneyUnit,
} from '@/features/analytics/analytics.util'
import { formatNumber, formatVnd, parseIsoDate } from '@/utils'
import { Bar, BarChart, LabelList, XAxis, YAxis } from 'recharts'

const CONFIG = {
  value: { color: 'var(--chart-1)' },
} satisfies ChartConfig

const WEEK = 7
const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

const formatDay = (date: string) => date.split('-').slice(1).reverse().join('/')

const formatWeekday = (date: string) =>
  WEEKDAYS[parseIsoDate(date)?.getDay() ?? 0]

type Day = { date: string; value: number; note: string }

/** Names the highest day, and in a week the lowest one too. An empty day needs no number. */
const withLabels = (days: Day[], formatLabel: (value: number) => string) => {
  const values = days.map(({ value }) => value)
  const lowest = Math.min(...values)
  const named = new Set([values.indexOf(Math.max(...values))])
  if (days.length <= WEEK && lowest > 0) named.add(values.indexOf(lowest))

  return days.map((day, index) => ({
    ...day,
    label: named.has(index) ? formatLabel(day.value) : '',
  }))
}

interface DailyChartProps {
  days: Day[]
  formatLabel: (value: number) => string
}

function DailyChart({ days, formatLabel }: DailyChartProps) {
  return (
    <ChartContainer
      config={CONFIG}
      // The number of a column at the edge may be wider than the column
      className='aspect-auto h-56 w-full text-[13px] [&_.recharts-surface]:overflow-visible'
    >
      <BarChart
        data={withLabels(days, formatLabel)}
        margin={{ top: 24, right: 0, bottom: 0, left: 0 }}
        barCategoryGap='20%'
      >
        <XAxis
          dataKey='date'
          tickLine={false}
          axisLine={{ stroke: 'var(--muted-foreground)', strokeOpacity: 0.5 }}
          tickMargin={8}
          minTickGap={16}
          tickFormatter={days.length <= WEEK ? formatWeekday : formatDay}
        />
        <YAxis hide domain={[0, 'dataMax']} />
        <ChartTooltip
          cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
          content={
            <ChartTooltipContent
              hideIndicator
              labelFormatter={(_, payload) =>
                formatDay(String(payload[0]?.payload.date))
              }
              formatter={(_value, _name, item) => (
                <span className='text-foreground font-medium tabular-nums'>
                  {String(item.payload.note)}
                </span>
              )}
            />
          }
        />
        <Bar
          dataKey='value'
          fill='var(--color-value)'
          radius={[4, 4, 0, 0]}
          maxBarSize={44}
          isAnimationActive={false}
        >
          <LabelList
            dataKey='label'
            position='top'
            offset={8}
            className='fill-foreground font-semibold tabular-nums'
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}

interface RevenueChartProps {
  days: RevenueDay[]
  unit: MoneyUnit
}

export function RevenueChart({ days, unit }: RevenueChartProps) {
  return (
    <DailyChart
      days={days.map(({ date, amount }) => ({
        date,
        value: amount,
        note: formatVnd(amount),
      }))}
      formatLabel={(amount) => formatInUnit(amount, unit)}
    />
  )
}

const describeAnswers = (practice: number, mock: number) =>
  `Luyện tập ${formatNumber(practice)} câu, thi thử ${formatNumber(mock)} câu`

export function AnswerChart({ days }: { days: AnswerDay[] }) {
  const practice = days.reduce((sum, day) => sum + day.practice, 0)
  const mock = days.reduce((sum, day) => sum + day.mock, 0)

  return (
    <>
      <DailyChart
        days={days.map((day) => ({
          date: day.date,
          value: day.practice + day.mock,
          note: describeAnswers(day.practice, day.mock),
        }))}
        formatLabel={formatNumber}
      />
      <p className='text-muted-foreground mt-3 text-sm'>
        {describeAnswers(practice, mock)}.
      </p>
    </>
  )
}
