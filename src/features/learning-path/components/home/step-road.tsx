'use client'

import { Credit } from '@/components/shared/credit'
import { STOP_STATE } from '@/features/learning-path/learning-path.constants'
import type { PathStep } from '@/features/learning-path/learning-path.type'
import {
  dayLabel,
  sessionName,
} from '@/features/learning-path/learning-path.util'
import { Gift } from 'lucide-react'
import Road from './road'
import StopIcon from './stop-icon'

interface StepRoadProps {
  step: PathStep
  /** The next milestone, a flag behind the hills */
  nextBand: number | undefined
  selected: number
  onSelect: (stop: number) => void
}

function MilestoneFlag({ band }: { band: number }) {
  return (
    <>
      <path
        d='M962 92 C 1034 92 1040 62 980 60 S 820 76 765 58'
        className='stroke-road'
        strokeWidth='9'
        strokeLinecap='round'
      />
      <path
        d='M765 56 V14'
        className='stroke-pole'
        strokeWidth='4'
        strokeLinecap='round'
      />
      <path d='M766 14 L796 23 L766 33 Z' className='fill-coin' />
      <text
        x='806'
        y='28'
        className='fill-mint-foreground text-[15px] font-bold'
      >
        Mốc {band.toFixed(1)}
      </text>
    </>
  )
}

export default function StepRoad({
  step,
  nextBand,
  selected,
  onSelect,
}: StepRoadProps) {
  return (
    <Road
      kind='step'
      label={`Các buổi của chặng ${step.number}`}
      end={{
        icon: <Gift className='size-6' aria-hidden />,
        label: (
          <Credit amount={step.rewards.sessions + step.rewards.test} signed />
        ),
      }}
      horizon={nextBand !== undefined && <MilestoneFlag band={nextBand} />}
      marks={step.stops.map(({ number, kind, state, date }) => ({
        key: String(number),
        state,
        mark: <StopIcon state={state} number={number} kind={kind} />,
        title: sessionName({ kind, number, order: number }),
        caption: state === STOP_STATE.DONE ? 'Đã xong' : date && dayLabel(date),
        isSelected: number === selected,
        onSelect: () => onSelect(number),
      }))}
    />
  )
}
