'use client'

import DayPicker from '@/features/learning-path/components/fields/day-picker'
import { STUDY_DAYS_MIN } from '@/features/learning-path/learning-path.constants'
import { SurveyQuestion, type SurveyScreenProps } from './survey-screen'

export default function DaysScreen({ answers, onChange }: SurveyScreenProps) {
  const count = answers.studyDays.length

  return (
    <SurveyQuestion
      title='Bạn rảnh những ngày nào trong tuần?'
      description={`Chọn từ ${STUDY_DAYS_MIN} ngày. Lỡ một ngày thì buổi đó chờ bạn tới cuối tuần.`}
    >
      <DayPicker
        value={answers.studyDays}
        onChange={(studyDays) => onChange({ studyDays })}
      />
      <p role='status' className='text-muted-foreground text-[15px]'>
        {count === STUDY_DAYS_MIN
          ? `Đang chọn ${count} ngày, mức ít nhất. Muốn đổi ngày thì chọn thêm ngày mới trước.`
          : `Đang chọn ${count} ngày.`}
      </p>
    </SurveyQuestion>
  )
}
