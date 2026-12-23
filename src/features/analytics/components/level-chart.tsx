'use client'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { LEVEL_LABEL } from '@/features/analytics/analytics.constants'
import type { LevelLearners } from '@/features/analytics/analytics.type'
import { formatShare } from '@/features/analytics/analytics.util'
import { formatNumber } from '@/utils'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  XAxis,
  YAxis,
} from 'recharts'

const LEVEL_CONFIG = {
  learners: {
    label: 'Người học',
    theme: { light: 'var(--chart-1)', dark: 'var(--chart-4)' },
  },
} satisfies ChartConfig

const ANIMATION_MS = 500

export function LevelChart({ levels }: { levels: LevelLearners[] }) {
  const total = levels.reduce((sum, { learners }) => sum + learners, 0)
  const peak = Math.max(...levels.map(({ learners }) => learners))
  const data = levels.map(({ level, learners }) => ({
    level,
    label: LEVEL_LABEL[level],
    learners,
    share: total === 0 ? 0 : learners / total,
  }))

  return (
    <ChartContainer config={LEVEL_CONFIG} className='aspect-auto h-56 w-full'>
      <BarChart data={data} margin={{ top: 20, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey='label'
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis
          width={36}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          tickFormatter={(value: number) => formatNumber(value)}
        />
        <ChartTooltip
          cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
          content={
            <ChartTooltipContent
              hideIndicator
              labelFormatter={(_, payload) =>
                `Band ${String(payload[0]?.payload.label ?? '')}`
              }
              formatter={(value, _name, item) => (
                <span className='text-foreground font-medium tabular-nums'>
                  {formatNumber(Number(value))} người học (
                  {formatShare(Number(item.payload.share))})
                </span>
              )}
            />
          }
        />
        <Bar
          dataKey='learners'
          radius={[6, 6, 0, 0]}
          maxBarSize={44}
          animationDuration={ANIMATION_MS}
        >
          {data.map(({ level, learners }) => (
            <Cell
              key={level}
              fill='var(--color-learners)'
              fillOpacity={learners > 0 && learners === peak ? 1 : 0.45}
            />
          ))}
          <LabelList
            dataKey='learners'
            position='top'
            offset={6}
            className='fill-muted-foreground text-xs tabular-nums'
            formatter={(value: unknown) =>
              Number(value) > 0 ? formatNumber(Number(value)) : ''
            }
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
