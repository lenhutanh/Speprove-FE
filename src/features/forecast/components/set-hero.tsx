'use client'

import { HillScene } from '@/components/shared/hill-scene'
import { Button } from '@/components/ui/button'
import { FORECAST_LIMITS } from '@/features/forecast/forecast.constants'
import {
  forecastHref,
  quarterMonths,
  quarterTitle,
} from '@/features/forecast/forecast.util'
import { usePracticeSummaryQuery } from '@/features/practice/attempt.query'
import { Link } from '@/i18n/navigation'
import { useForecastTopicListQuery } from '@/queries'
import type { ForecastType } from '@/types'
import { QuarterBadge } from './quarter-badge'

const TOPICS_SHOWN = 6

export function SetHero({ forecast }: { forecast: ForecastType }) {
  const { data: summaryRes } = usePracticeSummaryQuery(forecast.id)
  const { data: topicsRes } = useForecastTopicListQuery({
    enabled: true,
    params: {
      forecastId: forecast.id,
      page: 1,
      limit: FORECAST_LIMITS.TOPICS_MAX,
      sortOrder: 'asc',
    },
  })
  const summary = summaryRes?.data
  const topics = topicsRes?.data ?? []

  return (
    <section className='bg-mint relative flex flex-col items-start gap-3.5 overflow-hidden rounded-2xl px-5 pt-6 pb-33 sm:px-7'>
      <QuarterBadge forecast={forecast} />
      <h2 className='text-3xl font-bold tracking-tight'>
        {quarterTitle(forecast)}
      </h2>
      <p className='text-leaf'>{quarterMonths(forecast)}</p>
      {summary && summary.total > 0 && (
        <div className='w-full max-w-105 space-y-2'>
          <p className='font-semibold'>
            Bạn đã luyện {summary.practiced} trên {summary.total} câu
          </p>
          <div
            aria-hidden
            className='bg-card h-2.5 overflow-hidden rounded-full'
          >
            <div
              className='bg-tree-2 h-full rounded-full'
              style={{ width: `${(summary.practiced / summary.total) * 100}%` }}
            />
          </div>
        </div>
      )}
      {topics.length > 0 && (
        <ul className='flex flex-wrap gap-2'>
          {topics.slice(0, TOPICS_SHOWN).map((topic) => (
            <li
              key={topic.id}
              lang='en'
              className='bg-card rounded-lg px-3 py-2 text-sm'
            >
              {topic.name}
            </li>
          ))}
          {topics.length > TOPICS_SHOWN && (
            <li className='text-leaf px-1 py-2 text-sm'>
              và {topics.length - TOPICS_SHOWN} chủ đề khác
            </li>
          )}
        </ul>
      )}
      <Button asChild size='xl'>
        <Link href={forecastHref(forecast)}>Mở bộ đề</Link>
      </Button>
      <HillScene />
    </section>
  )
}
