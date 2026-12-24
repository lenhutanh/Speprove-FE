'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { Skeleton } from '@/components/ui/skeleton'
import { CONTENT_STATUS, PART_KIND } from '@/constants'
import route from '@/routes'
import { CONTENT_STATUS_LABEL } from '../../question-bank.constants'
import { useQuestionQuery, useTopicQuery } from '../../question-bank.query'
import type { QuestionScope } from '../../question-bank.type'
import { QuestionListView } from './question-list-view'

const KIND = { TOPIC: 'topic', CUE_CARD: 'cue-card' } as const

interface QuestionScopeViewProps {
  kind: (typeof KIND)[keyof typeof KIND]
  id: string
}

const NOT_FOUND = {
  [KIND.TOPIC]: 'Không tìm thấy chủ đề',
  [KIND.CUE_CARD]: 'Không tìm thấy cue card',
} as const

export function QuestionScopeView({ kind, id }: QuestionScopeViewProps) {
  const isTopic = kind === KIND.TOPIC
  const topicQuery = useTopicQuery(id, isTopic)
  const cueCardQuery = useQuestionQuery(id, !isTopic)
  const { isLoading, isError } = isTopic ? topicQuery : cueCardQuery

  const topic = topicQuery.data?.data
  const cueCard = cueCardQuery.data?.data
  const parent = isTopic
    ? topic && { label: topic.name, status: topic.status }
    : cueCard?.part === PART_KIND.TWO
      ? { label: cueCard.content, status: cueCard.status }
      : undefined

  const scope: QuestionScope = isTopic
    ? { part: PART_KIND.ONE, topicId: id }
    : { part: PART_KIND.THREE, parentId: id }

  if (isLoading) {
    return (
      <div className='space-y-6'>
        <Skeleton className='h-8 w-64' />
        <Skeleton className='h-64 w-full' />
      </div>
    )
  }

  if (isError || !parent) {
    return <EmptyState title={NOT_FOUND[kind]} />
  }

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title={parent.label}
        back={
          isTopic
            ? { href: route.adminTopics, label: 'Mọi chủ đề' }
            : {
                href: `${route.adminQuestions}?part=${PART_KIND.TWO}`,
                label: 'Mọi cue card',
              }
        }
        actions={
          <StatusBadge
            status={parent.status}
            label={CONTENT_STATUS_LABEL[parent.status]}
          />
        }
      />
      <QuestionListView
        scope={scope}
        parentLabel={parent.label}
        addDisabledReason={
          isTopic && parent.status === CONTENT_STATUS.DRAFT
            ? 'Kích hoạt chủ đề trước khi thêm câu hỏi'
            : undefined
        }
      />
    </div>
  )
}
