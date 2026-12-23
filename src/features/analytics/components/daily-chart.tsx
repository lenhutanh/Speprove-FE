'use client'

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { AnswerDay, RevenueDay } from '@/features/analytics/analytics.type'
import { formatNumber, formatVnd } from '@/utils'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'

const REVENUE_CONFIG = {
  amount: { label: 'Doanh thu', color: 'var(--chart-2)' },
} satisfies ChartConfig

const ANSWER_CONFIG = {
  practice: {
    label: 'Luyện tập',
    theme: { light: 'var(--chart-1)', dark: 'var(--chart-4)' },
  },
  mock: { label: 'Thi thử', color: 'var(--chart-2)' },
} satisfies ChartConfig

const ANIMATION_MS = 600

const compactNumber = new Intl.NumberFormat('vi-VN', { notation: 'compact' })

const formatDay = (date: string) => date.split('-').slice(1).reverse().join('/')

interface DailyChartProps {
  config: ChartConfig
  data: (RevenueDay | AnswerDay)[]
  formatValue: (value: number) => string
}

function DailyChart({ config, data, formatValue }: DailyChartProps) {
  const series = Object.keys(config)

  return (
    <ChartContainer config={config} className='aspect-auto h-62.5 w-full'>
      <AreaChart data={data} margin={{ left: 0, right: 12 }}>
        <defs>
          {series.map((key) => (
            <linearGradient
              key={key}
              id={`fill-${key}`}
              x1='0'
              y1='0'
              x2='0'
              y2='1'
            >
              <stop
                offset='5%'
                stopColor={`var(--color-${key})`}
                stopOpacity={0.5}
              />
              <stop
                offset='95%'
                stopColor={`var(--color-${key})`}
                stopOpacity={0.05}
              />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey='date'
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={32}
          tickFormatter={formatDay}
        />
        <YAxis
          width={52}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          tickFormatter={(value: number) => compactNumber.format(value)}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) =>
                formatDay(String(payload[0]?.payload.date))
              }
              formatter={(value, name, item) => (
                <>
                  <span
                    className='size-2.5 shrink-0 self-center rounded-[2px]'
                    style={{ backgroundColor: item.color }}
                  />
                  <span className='text-foreground font-medium tabular-nums'>
                    {formatValue(Number(value))}
                  </span>
                  <span className='text-muted-foreground'>
                    {config[String(name)]?.label}
                  </span>
                </>
              )}
            />
          }
        />
        {series.map((key) => (
          <Area
            key={key}
            dataKey={key}
            type='monotone'
            stroke={`var(--color-${key})`}
            strokeWidth={2}
            fill={`url(#fill-${key})`}
            animationDuration={ANIMATION_MS}
          />
        ))}
        {series.length > 1 && (
          <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
        )}
      </AreaChart>
    </ChartContainer>
  )
}

export function RevenueChart({ days }: { days: RevenueDay[] }) {
  return (
    <DailyChart config={REVENUE_CONFIG} data={days} formatValue={formatVnd} />
  )
}

export function AnswerChart({ days }: { days: AnswerDay[] }) {
  return (
    <DailyChart config={ANSWER_CONFIG} data={days} formatValue={formatNumber} />
  )
}
