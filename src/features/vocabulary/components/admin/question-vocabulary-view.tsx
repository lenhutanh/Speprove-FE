'use client'

import { DetailState } from '@/components/shared/detail-state'
import { PageHeader } from '@/components/shared/page-header'
import { PART_KIND } from '@/constants'
import { useQuestionQuery } from '@/features/question-bank/question-bank.query'
import type { QuestionType } from '@/features/question-bank/question-bank.type'
import route from '@/routes'
import { AddWordButton, QuestionWordTable } from './question-words'

const describeQuestion = (question: QuestionType) => {
  const place =
    question.part === PART_KIND.ONE && question.topicName
      ? `, chủ đề ${question.topicName}`
      : ''
  return `Câu Part ${question.part}${place}. Từ vựng gợi ý cho câu này.`
}

export function QuestionVocabularyView({ questionId }: { questionId: string }) {
  const { data, isLoading } = useQuestionQuery(questionId)
  const question = data?.data
  const back = {
    href: `${route.adminQuestions}?part=${question?.part ?? PART_KIND.ONE}`,
    label: 'Mọi câu hỏi',
  }

  if (!question) {
    return <DetailState isLoading={isLoading} noun='câu hỏi' back={back} />
  }

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title={question.content}
        description={describeQuestion(question)}
        back={back}
        actions={<AddWordButton question={question} />}
      />
      <QuestionWordTable question={question} />
    </div>
  )
}
