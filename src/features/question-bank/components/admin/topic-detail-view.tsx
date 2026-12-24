'use client'

import { DetailState } from '@/components/shared/detail-state'
import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { CONTENT_STATUS, PART_KIND } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import route from '@/routes'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useQuestionFilters } from '../../hooks/use-question-filters'
import {
  CONTENT_DIFFICULTY_LABEL,
  CONTENT_STATUS_OPTIONS,
} from '../../question-bank.constants'
import { useQuestionListQuery, useTopicQuery } from '../../question-bank.query'
import { ActivateDraftsButton } from './activate-drafts-button'
import { QuestionFormDialog } from './question-form-dialog'
import { QuestionTable } from './question-table'

const BACK = { href: route.adminTopics, label: 'Mọi chủ đề' }
const FILTER_KEYS = ['search', 'status'] as const

export function TopicDetailView({ topicId }: { topicId: string }) {
  const { data, isLoading } = useTopicQuery(topicId)
  const { query } = useQuestionFilters()
  const [formOpen, setFormOpen] = useState(false)

  const scope = { part: PART_KIND.ONE, topicId }
  const allQuestions = useQuestionListQuery({ ...scope, limit: 1 })
  const total = allQuestions.data?.meta?.total

  const topic = data?.data
  if (!topic) {
    return <DetailState isLoading={isLoading} noun='chủ đề' back={BACK} />
  }

  const isDraft = topic.status === CONTENT_STATUS.DRAFT
  const facts = [
    `Chủ đề Part 1, mức ${CONTENT_DIFFICULTY_LABEL[topic.difficulty].toLowerCase()}`,
    total !== undefined && `${total} câu hỏi`,
  ].filter(Boolean)

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title={topic.name}
        description={`${facts.join(', ')}.${isDraft ? ' Kích hoạt chủ đề trước khi thêm câu hỏi.' : ''}`}
        back={BACK}
        actions={
          <>
            <ActivateDraftsButton scope={scope} parentName={topic.name} />
            <HasPermission permission={PERMISSION.QUESTION.CREATE}>
              <Button
                size='touch'
                onClick={() => setFormOpen(true)}
                disabled={isDraft}
              >
                <Plus />
                Thêm câu hỏi
              </Button>
            </HasPermission>
          </>
        }
      />

      <FilterBar searchPlaceholder='Tìm theo nội dung'>
        <FilterSelect
          param='status'
          label='Trạng thái'
          allLabel='Mọi trạng thái'
          options={CONTENT_STATUS_OPTIONS}
        />
      </FilterBar>

      <QuestionTable
        query={{
          ...scope,
          search: query.search,
          status: query.status,
          page: query.page,
          limit: query.limit,
        }}
        filterKeys={FILTER_KEYS}
        hideParent
        emptyDescription='Thêm từng câu hoặc nhập nhiều câu từ JSON.'
      />

      <QuestionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        part={PART_KIND.ONE}
        parent={{ id: topic.id, label: topic.name }}
      />
    </div>
  )
}
