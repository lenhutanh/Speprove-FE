import { BandScore } from '@/components/shared/band-score'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  CRITERION_LABELS,
  type Criterion,
} from '@/features/learning-path/learning-path.constants'
import type { ProgressWeek } from '@/features/learning-path/learning-path.type'
import { trendOf } from '@/features/learning-path/progress.util'
import { Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts'

const CHART_CONFIG = {
  value: { color: 'var(--primary-ink)' },
} satisfies ChartConfig

const weekLabel = (number: number) => `Tuần ${number}`

function describeTrend({
  first,
  last,
  gain,
}: NonNullable<ReturnType<typeof trendOf>>): string {
  if (first.number === last.number) return weekLabel(last.number)
  const change =
    gain === 0
      ? 'bằng'
      : `${gain > 0 ? 'tăng' : 'giảm'} ${Math.abs(gain).toFixed(1)} từ`
  return `${weekLabel(last.number)}, ${change} tuần ${first.number}`
}

interface CriterionChartProps {
  criterion: Criterion
  weeks: ProgressWeek[]
  /** The band of the next milestone, a dashed line */
  milestone: number | undefined
  scale: [low: number, high: number]
}

export default function CriterionChart({
  criterion,
  weeks,
  milestone,
  scale,
}: CriterionChartProps) {
  const trend = trendOf(weeks, (week) => week.criteria?.[criterion])
  const data = weeks.map(({ number, criteria }) => ({
    number,
    value: criteria?.[criterion] ?? null,
  }))
  const ends = [...new Set([weeks[0].number, weeks[weeks.length - 1].number])]

  return (
    <figure className='min-w-0 space-y-2'>
      <figcaption className='flex items-baseline gap-2.5'>
        <BandScore value={trend?.last.value} className='text-2xl' />
        <span className='text-[15px]'>
          <strong className='block font-semibold'>
            {CRITERION_LABELS[criterion]}
          </strong>
          <span className='text-muted-foreground text-sm'>
            {trend ? describeTrend(trend) : 'Chưa đủ dữ liệu'}
          </span>
        </span>
      </figcaption>
      <ChartContainer
        config={CHART_CONFIG}
        className='aspect-auto h-36 w-full text-[13px]'
      >
        <LineChart
          data={data}
          margin={{ top: 8, right: 56, bottom: 0, left: 8 }}
        >
          <XAxis
            dataKey='number'
            ticks={ends}
            interval={0}
            tickFormatter={weekLabel}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)' }}
            tickMargin={8}
            padding={{ left: 16, right: 16 }}
          />
          <YAxis hide domain={scale} />
          {milestone !== undefined && (
            <ReferenceLine
              y={milestone}
              stroke='var(--muted-foreground)'
              strokeDasharray='4 4'
              label={{
                value: `Mốc ${milestone.toFixed(1)}`,
                position: 'right',
                fill: 'var(--muted-foreground)',
              }}
            />
          )}
          <ChartTooltip
            content={
              <ChartTooltipContent
                hideIndicator
                labelFormatter={(_, payload) =>
                  weekLabel(Number(payload[0]?.payload.number))
                }
                formatter={(value) => (
                  <span className='text-foreground font-medium tabular-nums'>
                    Band {Number(value).toFixed(1)}
                  </span>
                )}
              />
            }
          />
          <Line
            dataKey='value'
            stroke='var(--color-value)'
            strokeWidth={2}
            connectNulls
            isAnimationActive={false}
            dot={{
              r: 5,
              fill: 'var(--color-value)',
              stroke: 'var(--card)',
              strokeWidth: 2,
            }}
          />
        </LineChart>
      </ChartContainer>
    </figure>
  )
}
