'use client'

import { Credit } from '@/components/shared/credit'
import {
  BAND_STEP,
  MILESTONE_STATE,
  STOP_STATE,
} from '@/features/learning-path/learning-path.constants'
import type { PathMilestone } from '@/features/learning-path/learning-path.type'
import Road, { type RoadMark } from './road'

const STOP_BY_MILESTONE = {
  [MILESTONE_STATE.PASSED]: STOP_STATE.DONE,
  [MILESTONE_STATE.CURRENT]: STOP_STATE.NEXT,
  [MILESTONE_STATE.LATER]: STOP_STATE.LATER,
} as const

function toMark(
  { band, weeks, state, reward }: PathMilestone,
  isGoal: boolean,
): RoadMark {
  const isPassed = state === MILESTONE_STATE.PASSED
  return {
    key: String(band),
    state: STOP_BY_MILESTONE[state],
    mark: band.toFixed(1),
    title: isGoal ? 'Mục tiêu' : `Mốc ${band.toFixed(1)}`,
    caption: isPassed ? (
      'Đã qua'
    ) : (
      <>
        {weeks} tuần
        {reward > 0 && (
          <Credit amount={reward} signed className='flex justify-center' />
        )}
      </>
    ),
    isGoal,
  }
}

interface JourneyRoadProps {
  milestones: PathMilestone[]
  targetBand: number
  isCompact?: boolean
}

export default function JourneyRoad({
  milestones,
  targetBand,
  isCompact,
}: JourneyRoadProps) {
  const start = milestones[0].band - BAND_STEP

  return (
    <Road
      kind='journey'
      label='Các mốc tới mục tiêu'
      isCompact={isCompact}
      marks={[
        {
          key: 'start',
          state: STOP_STATE.DONE,
          mark: start.toFixed(1),
          title: 'Bắt đầu',
        },
        ...milestones.map((milestone) =>
          toMark(milestone, milestone.band === targetBand),
        ),
      ]}
    />
  )
}
