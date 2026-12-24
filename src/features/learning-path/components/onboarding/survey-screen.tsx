import type { SurveyAnswers } from '@/features/learning-path/learning-path.type'
import type { ReactNode } from 'react'

export interface SurveyScreenProps {
  answers: SurveyAnswers
  onChange: (changes: Partial<SurveyAnswers>) => void
}

interface SurveyQuestionProps {
  title: string
  description: string
  children: ReactNode
}

export function SurveyQuestion({
  title,
  description,
  children,
}: SurveyQuestionProps) {
  return (
    <>
      <div className='space-y-2'>
        <h1
          tabIndex={-1}
          className='text-2xl font-bold tracking-tight text-balance outline-none sm:text-3xl'
        >
          {title}
        </h1>
        <p className='text-muted-foreground'>{description}</p>
      </div>
      {children}
    </>
  )
}
