'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProgressDots } from '@/features/practice/components/mock-test/progress-dots'
import { MockTestType } from '@/features/practice/mock-test.constants'
import { SessionState } from '@/features/practice/mock-test.type'
import { useTranslations } from 'next-intl'

interface SessionTopBarProps {
  state: SessionState
  mode: MockTestType
  questionIndex: number
  totalQuestions: number
  part?: number
  onExit: () => void
}

function usePartBadge() {
  const t = useTranslations('mock_test.setup.modes')

  return (mode: MockTestType, part?: number): string => {
    if (part === 1) return t('mock_p1.label')
    if (part === 2) return t('mock_p2.label')
    if (part === 3) return t('mock_p3.label')
    if (mode === 'mock_p2') return t('mock_p2.label')
    if (mode === 'mock_p3') return t('mock_p3.label')
    return t('mock_p1.label')
  }
}

export function SessionTopBar({
  state,
  mode,
  questionIndex,
  totalQuestions,
  part,
  onExit,
}: SessionTopBarProps) {
  const tCommon = useTranslations('common')
  const getPartBadge = usePartBadge()

  return (
    <header className='flex h-12 shrink-0 items-center gap-3'>
      <Badge variant='outline'>{getPartBadge(mode, part)}</Badge>

      {/* Progress dots */}
      <ProgressDots
        total={totalQuestions}
        current={questionIndex}
        isRecording={state === 'user_speaking'}
      />

      {/* Exit */}
      <Button size={'sm'} variant={'destructive'} onClick={onExit}>
        {tCommon('exit')}
      </Button>
    </header>
  )
}
