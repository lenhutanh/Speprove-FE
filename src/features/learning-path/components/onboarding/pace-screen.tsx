'use client'

import { ChoiceRow } from '@/components/shared/choice-row'
import { RadioGroup } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import ScheduleNotes from '@/features/learning-path/components/fields/schedule-notes'
import {
  PACE,
  PACE_LABELS,
  type Pace,
} from '@/features/learning-path/learning-path.constants'
import { usePaceOptionsQuery } from '@/features/learning-path/learning-path.query'
import {
  comingExam,
  suggestTarget,
} from '@/features/learning-path/learning-path.util'
import { SurveyQuestion, type SurveyScreenProps } from './survey-screen'

export default function PaceScreen({ answers, onChange }: SurveyScreenProps) {
  const { speakingBand, hasExamDate, examDate, studyDays, pace } = answers
  const targetBand = answers.targetBand ?? suggestTarget(speakingBand)
  const { data, isPending } = usePaceOptionsQuery({
    from: speakingBand ?? undefined,
    target: targetBand,
    examDate: comingExam(hasExamDate ? examDate : null),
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
            />
          )
        })}
      </RadioGroup>
      <ScheduleNotes
        options={data?.data ?? []}
        speakingBand={speakingBand}
        targetBand={targetBand}
        studyDays={studyDays}
        pace={pace}
        onChange={onChange}
      />
    </SurveyQuestion>
  )
}
