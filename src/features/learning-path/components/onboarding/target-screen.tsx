'use client'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import {
  CHOSEN_TILE_CLASS,
  TILE_CLASS,
} from '@/features/learning-path/components/fields/tile'
import { TARGET_BAND } from '@/features/learning-path/learning-path.constants'
import {
  bandRange,
  suggestTarget,
} from '@/features/learning-path/learning-path.util'
import { cn } from 'cn'
import { SurveyQuestion, type SurveyScreenProps } from './survey-screen'

export default function TargetScreen({ answers, onChange }: SurveyScreenProps) {
  const target = answers.targetBand ?? suggestTarget(answers.speakingBand)

  return (
    <SurveyQuestion
      title='Bạn muốn đạt band bao nhiêu?'
      description='Sau này lúc nào cũng đổi được.'
    >
      <ToggleGroup
        type='single'
        spacing={2}
        aria-label='Band mục tiêu'
        value={String(target)}
        onValueChange={(value) =>
          value && onChange({ targetBand: Number(value) })
        }
        className='grid w-full grid-cols-3 gap-2.5 sm:grid-cols-6'
      >
        {bandRange(TARGET_BAND.MIN, TARGET_BAND.MAX).map((band) => (
          <ToggleGroupItem
            key={band}
            value={String(band)}
            className={cn(
              TILE_CLASS,
              CHOSEN_TILE_CLASS,
              'h-15 w-full text-lg font-bold tabular-nums',
            )}
          >
            {band.toFixed(1)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </SurveyQuestion>
  )
}
