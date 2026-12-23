'use client'

import { Credit } from '@/components/shared/credit'
import { RadioGroup } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import ChoiceRow from '@/features/learning-path/components/fields/choice-row'
import {
  PACE,
  PACE_LABELS,
  type Pace,
} from '@/features/learning-path/learning-path.constants'
import { usePaceOptionsQuery } from '@/features/learning-path/learning-path.query'
import { suggestTarget } from '@/features/learning-path/learning-path.util'
import { SurveyQuestion, type SurveyScreenProps } from './survey-screen'

export default function PaceScreen({ answers, onChange }: SurveyScreenProps) {
  const { speakingBand, targetBand, studyDays, pace } = answers
  const { data, isPending } = usePaceOptionsQuery({
    from: speakingBand ?? undefined,
    target: targetBand ?? suggestTarget(speakingBand),
  })

  return (
    <SurveyQuestion
      title='Mỗi buổi bạn học bao lâu?'
      description={`Học ${studyDays.length} buổi mỗi tuần. Con số bên dưới là ước tính cho nửa band đầu tiên.`}
    >
      <RadioGroup
        aria-label='Nhịp học'
        value={pace}
        onValueChange={(value) => onChange({ pace: value as Pace })}
      >
        {Object.values(PACE).map((value) => {
          const option = data?.data.find((item) => item.pace === value)
          const estimate = option?.byDays[studyDays.length]
          return (
            <ChoiceRow
              key={value}
              value={value}
              title={PACE_LABELS[value]}
              description={
                option && estimate
                  ? `${option.minutes} phút mỗi buổi, lên nửa band mất khoảng ${estimate.weeks} tuần`
                  : isPending && (
                      <Skeleton className='mt-1 h-4 w-56 max-w-full' />
                    )
              }
              aside={
                estimate && (
                  <>
                    <Credit amount={estimate.credits} />
                    /tuần
                  </>
                )
              }
            />
          )
        })}
      </RadioGroup>
    </SurveyQuestion>
  )
}
