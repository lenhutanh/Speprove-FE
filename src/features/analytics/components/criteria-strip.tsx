'use client'

import { Badge } from '@/components/ui/badge'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  CRITERION_LABEL,
  MAX_BAND,
} from '@/features/analytics/analytics.constants'
import type { StatsResult } from '@/features/analytics/analytics.query'
import type { LearnerOverview } from '@/features/analytics/analytics.type'
import {
  formatBand,
  formatBandDelta,
} from '@/features/analytics/analytics.util'
import { cn } from 'cn'
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
} from 'recharts'
import { StatsBlock } from './stats-block'

const ANIMATION_MS = 500

interface CriteriaStripProps {
  result: StatsResult<LearnerOverview>
}

export function CriteriaStrip({ result }: CriteriaStripProps) {
  const data = result.data?.data
  const forecast = data?.forecast
  const previous = data?.previous

  const currentLabel = forecast
    ? `Quý ${forecast.quarter}/${forecast.year}`
    : 'Kỳ hiện tại'
  const previousLabel = previous
    ? `Quý ${previous.quarter}/${previous.year}`
    : 'Quý trước'

  const config = {
    current: {
      label: currentLabel,
      theme: { light: 'var(--chart-1)', dark: 'var(--chart-4)' },
    },
    previous: {
      label: previousLabel,
      color: 'var(--muted-foreground)',
    },
  } satisfies ChartConfig

  return (
    <StatsBlock
      title={
        forecast
          ? `4 tiêu chí chấm điểm · Quý ${forecast.quarter}/${forecast.year}`
          : '4 tiêu chí chấm điểm'
      }
      description={
        previous
          ? `Điểm trung bình toàn forecast, so với Quý ${previous.quarter}/${previous.year}`
          : 'Điểm trung bình toàn forecast'
      }
      className='min-w-0'
      result={result}
      isEmpty={(overview) => overview.average.current === null}
      emptyText='Chưa có lượt nào được chấm trong forecast này'
    >
      {({ criteria }) => {
        const bands = Object.values(criteria)
          .map(({ current }) => current)
          .filter((band) => band !== null)
        const lowest = Math.min(...bands)
        const hasLowest = bands.some((band) => band !== lowest)
        const hasPrevious = Object.values(criteria).some(
          ({ previous: prev }) => prev !== null,
        )

        const radarData = CRITERION_LABEL.map(([criterion, label]) => ({
          label,
          current: criteria[criterion].current ?? 0,
          previous: criteria[criterion].previous ?? 0,
          rawCurrent: criteria[criterion].current,
          rawPrevious: criteria[criterion].previous,
        }))

        return (
          <div className='grid grid-cols-1 items-center gap-6 lg:grid-cols-5'>
            <div className='space-y-2 lg:col-span-2'>
              <ChartContainer
                config={config}
                className='mx-auto aspect-square max-h-60 w-full'
              >
                <RadarChart
                  data={radarData}
                  margin={{ top: 8, right: 24, bottom: 8, left: 24 }}
                >
                  <PolarGrid />
                  <PolarAngleAxis dataKey='label' tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, MAX_BAND]}
                    tick={false}
                    axisLine={false}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(_value, name, item) => {
                          const key = String(name)
                          const raw =
                            key === 'previous'
                              ? (item.payload.rawPrevious as number | null)
                              : (item.payload.rawCurrent as number | null)
                          return (
                            <>
                              <span
                                className='size-2.5 shrink-0 self-center rounded-[2px]'
                                style={{ backgroundColor: item.color }}
                              />
                              <span className='text-foreground font-medium tabular-nums'>
                                {formatBand(raw)}
                              </span>
                              <span className='text-muted-foreground'>
                                {config[key as keyof typeof config]?.label}
                              </span>
                            </>
                          )
                        }}
                      />
                    }
                  />
                  {hasPrevious && (
                    <Radar
                      dataKey='previous'
                      stroke='var(--color-previous)'
                      strokeWidth={1.5}
                      strokeDasharray='4 4'
                      fill='var(--color-previous)'
                      fillOpacity={0.12}
                      animationDuration={ANIMATION_MS}
                    />
                  )}
                  <Radar
                    dataKey='current'
                    stroke='var(--color-current)'
                    strokeWidth={2}
                    fill='var(--color-current)'
                    fillOpacity={0.28}
                    animationDuration={ANIMATION_MS}
                  />
                </RadarChart>
              </ChartContainer>
              <div className='text-muted-foreground flex flex-wrap items-center justify-center gap-4 text-xs'>
                <span className='inline-flex items-center gap-1.5'>
                  <span className='bg-chart-1 dark:bg-chart-4 h-2 w-3 rounded-[2px]' />
                  {currentLabel}
                </span>
                {hasPrevious && (
                  <span className='inline-flex items-center gap-1.5'>
                    <span className='border-muted-foreground h-0 w-3 border-t-2 border-dashed' />
                    {previousLabel}
                  </span>
                )}
              </div>
            </div>

            <div className='space-y-2.5 lg:col-span-3'>
              {CRITERION_LABEL.map(([criterion, label]) => {
                const { current, previous: prev } = criteria[criterion]
                const isWeakest = hasLowest && current === lowest
                const delta = formatBandDelta(current, prev)

                return (
                  <div
                    key={criterion}
                    className={cn(
                      'flex items-center justify-between gap-4 rounded-lg border px-3.5 py-2.5',
                      isWeakest
                        ? 'border-amber-500/40 bg-amber-500/5'
                        : 'border-border',
                    )}
                  >
                    <div className='flex items-center gap-2'>
                      <span className='text-sm font-medium'>{label}</span>
                      {isWeakest && (
                        <Badge
                          variant='outline'
                          className='border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        >
                          Thấp nhất
                        </Badge>
                      )}
                    </div>
                    <div className='flex items-baseline gap-2.5 tabular-nums'>
                      {prev !== null && previous && (
                        <span className='text-muted-foreground text-xs'>
                          Q{previous.quarter}/{previous.year}:{' '}
                          {formatBand(prev)}
                        </span>
                      )}
                      {delta && (
                        <span
                          className={cn(
                            'text-xs font-medium',
                            delta.startsWith('-')
                              ? 'text-destructive'
                              : 'text-emerald-600 dark:text-emerald-400',
                          )}
                        >
                          {delta}
                        </span>
                      )}
                      <span className='w-8 text-right text-lg font-semibold'>
                        {formatBand(current)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      }}
    </StatsBlock>
  )
}
