'use client'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { PART_KIND } from '@/constants'
import {
  CRITERION_NAME,
  MIN_SCORED,
  UNIT_LABEL,
} from '@/features/analytics/analytics.constants'
import type { StatsResult } from '@/features/analytics/analytics.query'
import type {
  ContentStats,
  ForecastRef,
  PartCoverage,
} from '@/features/analytics/analytics.type'
import {
  formatBand,
  formatBandDelta,
} from '@/features/analytics/analytics.util'
import { useAnalyticsParams } from '@/features/analytics/hooks/use-analytics-params'
import { formatNumber } from '@/utils'
import { StatsBlock } from './stats-block'
import { UnitRanking } from './unit-ranking'

const PARTS = Object.values(PART_KIND)

const formatLeastDescription = (
  coverage: PartCoverage | null | undefined,
  forecast: ForecastRef | null | undefined,
  unit: string,
) => {
  if (!coverage) return 'Trong forecast đang xem, gồm cả nội dung chưa ai luyện'
  const prefix = forecast ? `Quý ${forecast.quarter}/${forecast.year}: ` : ''
  return `${prefix}${formatNumber(coverage.practiced)}/${formatNumber(coverage.total)} ${unit.toLowerCase()} đã luyện`
}

interface ContentSectionProps {
  forecast?: ForecastRef | null
  content: StatsResult<ContentStats>
}

export function ContentSection({ forecast, content }: ContentSectionProps) {
  const { part, setPart } = useAnalyticsParams()
  const unit = UNIT_LABEL[part]
  const data = content.data?.data
  const average = data?.average ?? null

  return (
    <section className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='space-y-0.5'>
          <h2 className='text-base font-semibold'>Nội dung theo từng part</h2>
          <p className='text-muted-foreground text-sm'>
            Chủ đề và cue card nổi bật trong forecast đang xem.
          </p>
        </div>
        <ToggleGroup
          type='single'
          variant='outline'
          size='sm'
          aria-label='Chọn part'
          value={String(part)}
          onValueChange={(value) => {
            const next = PARTS.find((item) => String(item) === value)
            if (next) setPart(next)
          }}
        >
          {PARTS.map((item) => (
            <ToggleGroupItem key={item} value={String(item)}>
              Part {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className='grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3'>
        <StatsBlock
          title={`${unit} điểm thấp nhất`}
          description={
            average === null
              ? 'So với trung bình của part'
              : `So với trung bình Part ${part}: ${formatBand(average)}`
          }
          className='min-w-0'
          result={content}
          isEmpty={({ lowest }) => lowest.length === 0}
          emptyText={`Chưa đủ dữ liệu, mỗi nội dung cần ít nhất ${MIN_SCORED} lượt chấm`}
        >
          {({ lowest }) => (
            <UnitRanking
              part={part}
              units={lowest}
              read={({ band, scored, weakest }) => ({
                value: formatBand(band),
                delta: formatBandDelta(band, average),
                subtext: weakest
                  ? `${formatNumber(scored)} lượt chấm · Yếu nhất: ${CRITERION_NAME[weakest.criterion]} ${formatBand(weakest.band)}`
                  : `${formatNumber(scored)} lượt chấm`,
              })}
            />
          )}
        </StatsBlock>

        <StatsBlock
          title={`${unit} luyện nhiều nhất`}
          description='Xếp theo số lượt luyện tập'
          className='min-w-0'
          result={content}
          isEmpty={({ mostUsed }) => mostUsed.length === 0}
          emptyText='Chưa có lượt luyện nào cho part này trong forecast'
        >
          {({ mostUsed }) => (
            <UnitRanking
              part={part}
              units={mostUsed}
              read={({ attempts }) => ({
                value: formatNumber(attempts),
                note: 'lượt luyện',
              })}
            />
          )}
        </StatsBlock>

        <StatsBlock
          title={`${unit} luyện ít nhất`}
          description={formatLeastDescription(data?.coverage, forecast, unit)}
          className='min-w-0 lg:col-span-2 xl:col-span-1'
          result={content}
          isEmpty={({ leastUsed }) => leastUsed.length === 0}
          emptyText='Forecast này chưa có nội dung cho part đang chọn'
        >
          {({ leastUsed }) => (
            <UnitRanking
              part={part}
              units={leastUsed}
              read={({ attempts }) =>
                attempts === 0
                  ? { badge: 'Chưa có lượt' }
                  : {
                      value: formatNumber(attempts),
                      note: 'lượt luyện',
                    }
              }
            />
          )}
        </StatsBlock>
      </div>
    </section>
  )
}
