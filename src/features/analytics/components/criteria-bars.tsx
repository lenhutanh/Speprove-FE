import { BandScore } from '@/components/shared/band-score'
import { BAND_SCORE_FILL } from '@/constants'
import {
  CRITERIA,
  CRITERION_NAME,
  MAX_BAND,
} from '@/features/analytics/analytics.constants'
import type { LearnerOverview } from '@/features/analytics/analytics.type'
import { bandChange } from '@/features/analytics/analytics.util'
import { getBandScoreMeta } from '@/lib'
import { ChangeText } from './change-text'

export function CriteriaBars({ criteria }: Pick<LearnerOverview, 'criteria'>) {
  return (
    <ul className='space-y-4 pt-1'>
      {CRITERIA.map((criterion) => {
        const { current } = criteria[criterion]
        return (
          <li
            key={criterion}
            className='grid grid-cols-[5rem_minmax(0,1fr)_2rem_4.75rem] items-center gap-3'
          >
            <span>{CRITERION_NAME[criterion]}</span>
            <span className='bg-secondary h-2 overflow-hidden rounded-full'>
              <span
                className='block h-full rounded-full'
                style={{
                  width: `${((current ?? 0) / MAX_BAND) * 100}%`,
                  backgroundColor:
                    BAND_SCORE_FILL[getBandScoreMeta(current).variant],
                }}
              />
            </span>
            <BandScore value={current} className='text-right text-lg' />
            <ChangeText
              change={bandChange(criteria[criterion])}
              className='text-right'
            />
          </li>
        )
      })}
    </ul>
  )
}
