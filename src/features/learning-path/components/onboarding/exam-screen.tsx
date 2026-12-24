'use client'

import { Label } from '@/components/ui/label'
import { RadioGroup } from '@/components/ui/radio-group'
import ChoiceRow from '@/features/learning-path/components/fields/choice-row'
import ExamDatePicker from '@/features/learning-path/components/fields/exam-date-picker'
import { SurveyQuestion, type SurveyScreenProps } from './survey-screen'

const OPEN = 'open'
const DATED = 'dated'

export default function ExamScreen({ answers, onChange }: SurveyScreenProps) {
  const { hasExamDate, examDate } = answers

  return (
    <SurveyQuestion
      title='Khi nào bạn thi?'
      description='Có ngày thi thì lộ trình sẽ canh cho kịp.'
    >
      <RadioGroup
        aria-label='Ngày thi'
        value={hasExamDate ? DATED : OPEN}
        onValueChange={(value) => onChange({ hasExamDate: value === DATED })}
      >
        <ChoiceRow value={OPEN} title='Mình chưa quyết định' />
        <ChoiceRow value={DATED} title='Mình có ngày thi rồi' />
      </RadioGroup>
      {hasExamDate && (
        <div className='flex items-center gap-3.5 px-4.5'>
          <Label htmlFor='exam-date' className='text-base font-normal'>
            Ngày thi
          </Label>
          <ExamDatePicker
            id='exam-date'
            value={examDate}
            onChange={(date) => onChange({ examDate: date })}
          />
        </div>
      )}
    </SurveyQuestion>
  )
}
