'use client'

import { Button } from '@/components/ui/button'
import {
  DENSE_STUDY_DAYS,
  PACE,
  PACE_LABELS,
  TARGET_BAND,
  type Pace,
} from '@/features/learning-path/learning-path.constants'
import type {
  PaceEstimate,
  PaceOption,
} from '@/features/learning-path/learning-path.type'
import { useState } from 'react'

const PACES = Object.values(PACE)

interface ScheduleNotesProps {
  options: PaceOption[]
  speakingBand: number | null
  targetBand: number
  studyDays: number[]
  pace: Pace
  onChange: (changes: { targetBand?: number; pace?: Pace }) => void
}

/** How far a pace gets before the exam. */
const bandOf = (estimate: PaceEstimate | undefined, target: number) =>
  estimate?.fits ? target : (estimate?.reachableBand ?? 0)

/** The next pace that gets further than the chosen one. */
function betterPace({
  options,
  studyDays,
  pace,
  targetBand,
}: ScheduleNotesProps): { pace: Pace; band: number } | undefined {
  const reach = (value: Pace) =>
    bandOf(
      options.find((option) => option.pace === value)?.byDays[studyDays.length],
      targetBand,
    )
  const now = reach(pace)
  return PACES.slice(PACES.indexOf(pace) + 1)
    .map((value) => ({ pace: value, band: reach(value) }))
    .find(({ band }) => band > now)
}

function TargetNote(props: ScheduleNotesProps) {
  const { options, speakingBand, targetBand, studyDays, pace, onChange } = props
  const [keptBand, setKeptBand] = useState<number | null>(null)
  const { fits, reachableBand = null } =
    options.find((option) => option.pace === pace)?.byDays[studyDays.length] ??
    {}
  // While the next figures load, the old ones can still name the chosen target
  const isShown =
    fits === false &&
    keptBand !== targetBand &&
    (reachableBand === null || reachableBand < targetBand)
  if (!isShown || speakingBand === null) return null

  const faster = betterPace(props)
  return (
    <div
      role='status'
      className='bg-sun text-sun-foreground space-y-3 rounded-xl px-5 py-4.5 text-[15px]'
    >
      <div>
        <strong className='block text-lg'>
          Mục tiêu {targetBand.toFixed(1)} hơi gấp so với ngày thi
        </strong>
        <p>
          {reachableBand === null
            ? `Từ giờ tới ngày thi chưa đủ để lên nửa band. Khoảng thời gian này hợp để luyện chắc band ${speakingBand.toFixed(1)} hiện tại.`
            : `Với lịch này, tới ngày thi bạn kịp khoảng ${reachableBand.toFixed(1)}.`}
        </p>
      </div>
      <div className='flex flex-wrap gap-2.5'>
        {reachableBand !== null && reachableBand >= TARGET_BAND.MIN && (
          <Button
            size='touch'
            onClick={() => onChange({ targetBand: reachableBand })}
          >
            Đặt mục tiêu {reachableBand.toFixed(1)}
          </Button>
        )}
        {faster && (
          <Button
            size='touch'
            variant='outline'
            onClick={() => onChange({ pace: faster.pace })}
          >
            Đổi sang {PACE_LABELS[faster.pace]}, kịp {faster.band.toFixed(1)}
          </Button>
        )}
        <Button
          size='touch'
          variant='outline'
          onClick={() => setKeptBand(targetBand)}
        >
          Giữ mục tiêu {targetBand.toFixed(1)}
        </Button>
      </div>
    </div>
  )
}

/** What to know about a goal before it is saved. Nothing here blocks saving. */
export default function ScheduleNotes(props: ScheduleNotesProps) {
  const isDense =
    props.pace === PACE.FAST && props.studyDays.length >= DENSE_STUDY_DAYS

  return (
    <>
      <TargetNote {...props} />
      {isDense && (
        <p className='text-muted-foreground text-[15px]'>
          Lịch này khá dày. Nghỉ 1 hoặc 2 ngày mỗi tuần giúp bạn đỡ mệt và nhớ
          lâu hơn.
        </p>
      )}
    </>
  )
}
