'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import type { PartKind } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useVocabularyCountsQuery } from '@/features/vocabulary/vocabulary.query'
import { usePermission } from '@/hooks'
import { useRouter } from '@/i18n/navigation'
import { MessageCircleQuestion } from 'lucide-react'
import { useState } from 'react'
import { useQuestionActions } from '../../hooks/use-question-actions'
import { useQuestionListQuery } from '../../question-bank.query'
import type { QuestionListQuery, QuestionType } from '../../question-bank.type'
import { getQuestionColumns, getQuestionHref } from './question-columns'
import { QuestionFormDialog } from './question-form-dialog'

interface QuestionTableProps {
  query: QuestionListQuery & { part: PartKind }
  filterKeys?: readonly string[]
  /** Inside one topic or cue card */
  hideParent?: boolean
  noun?: string
  emptyDescription?: string
}

/** The questions of one part, with everything that can be done to a question. */
export function QuestionTable({
  query,
  filterKeys,
  hideParent,
  noun = 'câu hỏi',
  emptyDescription,
}: QuestionTableProps) {
  const router = useRouter()
  const { can } = usePermission()
  const { data, isLoading, isError, refetch } = useQuestionListQuery(query)
  const { toggleStatus, remove, confirmProps } = useQuestionActions()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<QuestionType | null>(null)

  const questions = data?.data ?? []
  const canSeeWords = can(PERMISSION.VOCABULARY.LIST)
  const countsQuery = useVocabularyCountsQuery(
    questions.map((question) => question.id),
    canSeeWords,
  )
  const vocabularyCounts = canSeeWords
    ? new Map(countsQuery.data?.data?.map((row) => [row.questionId, row.count]))
    : undefined

  const columns = getQuestionColumns(
    query.part,
    {
      onEdit: (question) => {
        setEditing(question)
        setFormOpen(true)
      },
      onToggleStatus: toggleStatus,
      onDelete: remove,
      onView: (question) => router.push(getQuestionHref(question)),
    },
    { hideParent, vocabularyCounts },
  )

  return (
    <>
      <DataTable
        columns={columns}
        data={questions}
        meta={data?.meta}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun={noun}
        filterKeys={filterKeys}
        emptyIcon={<MessageCircleQuestion />}
        emptyDescription={emptyDescription}
      />
      {editing && (
        <QuestionFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          part={editing.part}
          question={editing}
        />
      )}
      <ConfirmDialog {...confirmProps} />
    </>
  )
}
