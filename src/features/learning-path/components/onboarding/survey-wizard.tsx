'use client'

import { Container } from '@/components/layout'
import { BrandLogo } from '@/components/shared/brand-logo'
import { Button } from '@/components/ui/button'
import {
  DEFAULT_STUDY_DAYS,
  PACE,
  PATH_STAGE,
} from '@/features/learning-path/learning-path.constants'
import { useSaveGoalMutation } from '@/features/learning-path/learning-path.query'
import type { SurveyAnswers } from '@/features/learning-path/learning-path.type'
import { suggestTarget } from '@/features/learning-path/learning-path.util'
import { useNavigate } from '@/hooks'
import type { UserResType } from '@/types'
import { toIsoDate } from '@/utils'
import { useEffect, useRef, useState, type ComponentType } from 'react'
import { toast } from 'sonner'
import BandScreen from './band-screen'
import DaysScreen from './days-screen'
import ExamScreen from './exam-screen'
import PaceScreen from './pace-screen'
import SurveyRoad from './survey-road'
import type { SurveyScreenProps } from './survey-screen'
import TargetScreen from './target-screen'
import TestOffer from './test-offer'

const SCREENS: ComponentType<SurveyScreenProps>[] = [
  BandScreen,
  TargetScreen,
  ExamScreen,
  DaysScreen,
  PaceScreen,
]

type Profile = Pick<UserResType, 'targetBand' | 'examDate'>

function firstAnswers({ targetBand, examDate }: Profile): SurveyAnswers {
  const hasExamDate = Boolean(examDate && examDate >= toIsoDate(new Date()))
  return {
    speakingBand: null,
    targetBand: targetBand ?? null,
    hasExamDate,
    examDate: hasExamDate ? examDate! : null,
    studyDays: DEFAULT_STUDY_DAYS,
    pace: PACE.NORMAL,
  }
}

interface SurveyWizardProps {
  profile: Profile
  /** The page that opens after the survey */
  nextHref: string
}

export default function SurveyWizard({ profile, nextHref }: SurveyWizardProps) {
  const [answers, setAnswers] = useState(() => firstAnswers(profile))
  const [step, setStep] = useState(0)
  const content = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const saveGoal = useSaveGoalMutation()

  // None after the last question, when the free test is offered
  const Screen: ComponentType<SurveyScreenProps> | undefined = SCREENS[step]
  const isLast = step === SCREENS.length - 1
  const isMissingDate =
    Screen === ExamScreen && answers.hasExamDate && !answers.examDate

  useEffect(() => {
    if (step > 0) content.current?.querySelector('h1')?.focus()
  }, [step])

  const save = () => {
    const { speakingBand, targetBand, hasExamDate, examDate, studyDays, pace } =
      answers
    saveGoal.mutate(
      {
        targetBand: targetBand ?? suggestTarget(speakingBand),
        examDate: hasExamDate ? examDate : null,
        studyDays,
        pace,
        speakingBand: speakingBand ?? undefined,
      },
      {
        onSuccess: ({ data }) => {
          if (data.stage === PATH_STAGE.STARTER) setStep(SCREENS.length)
          else navigate(nextHref, { replace: true })
        },
        onError: () =>
          toast.error('Chưa lưu được khảo sát. Bạn thử lại giúp mình nhé.'),
      },
    )
  }

  return (
    <div className='bg-card flex min-h-svh flex-col'>
      <header className='bg-mint overflow-hidden'>
        <Container className='pb-0' contentClassName='space-y-1'>
          <div className='flex min-h-10 items-center justify-between'>
            <BrandLogo />
            <span className='text-leaf text-sm'>
              {Screen
                ? `Câu ${step + 1} trên ${SCREENS.length}`
                : 'Đã xong khảo sát'}
            </span>
          </div>
          <SurveyRoad step={step} />
        </Container>
      </header>
      <main>
        <Container size='small' className='py-9'>
          <div ref={content} className='mx-auto max-w-152 space-y-6'>
            {Screen ? (
              <>
                <Screen
                  answers={answers}
                  onChange={(changes) =>
                    setAnswers((current) => ({ ...current, ...changes }))
                  }
                />
                <div className='flex gap-3 pt-2'>
                  {step > 0 && (
                    <Button
                      size='xl'
                      variant='outline'
                      onClick={() => setStep(step - 1)}
                    >
                      Quay lại
                    </Button>
                  )}
                  <Button
                    size='xl'
                    className='flex-1'
                    disabled={isMissingDate || saveGoal.isPending}
                    onClick={() => (isLast ? save() : setStep(step + 1))}
                  >
                    {isLast && answers.speakingBand !== null
                      ? 'Xem lộ trình của mình'
                      : 'Tiếp tục'}
                  </Button>
                </div>
              </>
            ) : (
              <TestOffer laterHref={nextHref} />
            )}
          </div>
        </Container>
      </main>
    </div>
  )
}
