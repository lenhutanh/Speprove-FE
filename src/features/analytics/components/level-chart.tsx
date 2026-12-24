'use client'

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { BAND_SCORE_FILL } from '@/constants'
import {
  LEVEL_BAND,
  LEVEL_LABEL,
} from '@/features/analytics/analytics.constants'
import type { LevelLearners } from '@/features/analytics/analytics.type'
import { formatShare } from '@/features/analytics/analytics.util'
import { getBandScoreMeta } from '@/lib'
import { formatNumber } from '@/utils'
import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from 'recharts'

const CONFIG = { learners: {} } satisfies ChartConfig

export function LevelChart({ levels }: { levels: LevelLearners[] }) {
  const total = levels.reduce((sum, { learners }) => sum + learners, 0)
  const data = levels.map(({ level, learners }) => ({
    level,
    learners,
    label: LEVEL_LABEL[level],
    share: learners / total,
  }))

  return (
    <ChartContainer
      config={CONFIG}
      className='aspect-auto h-52 w-full text-[13px]'
    >
      <BarChart data={data} margin={{ top: 24, right: 0, bottom: 0, left: 0 }}>
        <XAxis
          dataKey='label'
          tickLine={false}
          axisLine={{ stroke: 'var(--border)' }}
          tickMargin={8}
          interval={0}
        />
        <YAxis hide />
        <ChartTooltip
          cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
          content={
            <ChartTooltipContent
              hideIndicator
              labelFormatter={(_, payload) =>
                `Band ${String(payload[0]?.payload.label).toLowerCase()}`
              }
              formatter={(value, _name, item) => (
                <span className='text-foreground font-medium tabular-nums'>
                  {formatNumber(Number(value))} người học,{' '}
                  {formatShare(Number(item.payload.share))}
                </span>
              )}
            />
          }
        />
        <Bar
          dataKey='learners'
          radius={[4, 4, 0, 0]}
          maxBarSize={44}
          isAnimationActive={false}
        >
          {data.map(({ level }) => (
            <Cell
              key={level}
              fill={
                BAND_SCORE_FILL[getBandScoreMeta(LEVEL_BAND[level]).variant]
              }
            />
          ))}
          <LabelList
            dataKey='learners'
            position='top'
            offset={8}
            className='fill-foreground font-semibold tabular-nums'
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
