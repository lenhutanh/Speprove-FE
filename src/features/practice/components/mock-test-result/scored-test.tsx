'use client'

import { BandScore } from '@/components/shared/band-score'
import { Button } from '@/components/ui/button'
import {
  CRITERIA,
  CRITERION_LABELS,
} from '@/features/learning-path/learning-path.constants'
import { useLearningPathQuery } from '@/features/learning-path/learning-path.query'
import { distanceToGoal } from '@/features/learning-path/learning-path.util'
import AttemptDetailDialog from '@/features/practice/components/attempt-detail/attempt-detail-dialog'
import { PartAnswers } from '@/features/practice/components/mock-test-result/part-answers'
import { MOCK_TEST_TYPE } from '@/features/practice/mock-test.constants'
import type {
  MockTestResponseDto,
  MockTestResult,
} from '@/features/practice/mock-test.type'
import { testName } from '@/features/practice/mock-test.util'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { formatDate } from '@/utils/date.util'
import { useState } from 'react'

const CUE_CARD_PART = 2

interface ScoredTestProps {
  test: MockTestResponseDto
  result: MockTestResult
}

export function ScoredTest({ test, result }: ScoredTestProps) {
  const [openId, setOpenId] = useState<string | null>(null)
  const { data: path } = useLearningPathQuery()
  const goal = path?.data?.goal

  const answers = [...(test.attempts ?? [])].sort((a, b) => a.order - b.order)
  const opened = answers.find(({ id }) => id === openId)
  const parts = [...new Set(answers.map(({ part }) => part))]
  const note = test.items?.find(({ part }) => part === CUE_CARD_PART)?.note

  return (
    <div className='flex flex-col gap-6'>
      <div className='grid gap-4 md:grid-cols-[2fr_3fr] md:gap-6'>
        <section className='bg-mint flex flex-col justify-center gap-2.5 rounded-2xl px-6 py-7'>
          <h1 className='text-leaf'>
            {test.type === MOCK_TEST_TYPE.FULL_TEST
              ? 'Band tổng cả bài thi'
              : `Band ${testName(test.type)}`}
          </h1>
          <BandScore value={result.overall} className='text-6xl' />
          {goal && result.overall !== null && (
            <p className='text-xl font-bold text-balance'>
              {distanceToGoal(result.overall, goal.targetBand)}
            </p>
          )}
          <p className='text-leaf text-[15px]'>
            Thi ngày {formatDate(test.finishedAt)}. Đây là ước lượng của AI,
            không phải điểm IELTS chính thức.
          </p>
        </section>
        <ul className='grid grid-cols-2 gap-3'>
          {CRITERIA.map((criterion) => (
            <li
              key={criterion}
              className='bg-card flex flex-col justify-between gap-2 rounded-xl border px-5 py-4'
            >
              {CRITERION_LABELS[criterion]}
              <BandScore value={result[criterion]} className='text-4xl' />
            </li>
          ))}
        </ul>
      </div>

      {parts.map((part) => (
        <PartAnswers
          key={part}
          part={part}
          band={result.byPart.find((item) => item.part === part)?.overall}
          answers={answers.filter((answer) => answer.part === part)}
          note={part === CUE_CARD_PART ? note : undefined}
          onOpen={({ id }) => setOpenId(id)}
        />
      ))}

      <div className='flex flex-wrap gap-3'>
        <Button asChild size='xl'>
          <Link href={route.learningPath}>Về lộ trình</Link>
        </Button>
        <Button asChild size='xl' variant='outline'>
          <Link href={`${route.mockTest}?type=${test.type}`}>Thi lượt mới</Link>
        </Button>
      </div>

      <AttemptDetailDialog
        attemptId={openId}
        title={opened?.question.content ?? ''}
        onClose={() => setOpenId(null)}
      />
    </div>
  )
}
