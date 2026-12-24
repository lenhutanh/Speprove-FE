'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { Button } from '@/components/ui/button'
import { CONTENT_STATUS, DEFAULT_PAGE_SIZE } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import type { QuestionType } from '@/features/question-bank/question-bank.type'
import { parsePage } from '@/features/question-bank/question-bank.util'
import { useQueryParams } from '@/hooks'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { BookA, Plus, X } from 'lucide-react'
import { useState } from 'react'
import {
  useUnlinkWordMutation,
  useVocabularyListQuery,
} from '../../vocabulary.query'
import type { AdminVocabulary } from '../../vocabulary.type'
import { getWordColumns } from './vocabulary-columns'
import { VocabularyFormDialog } from './vocabulary-form-dialog'

interface AddWordButtonProps {
  question: QuestionType
  variant?: 'default' | 'outline'
}

export function AddWordButton({ question, variant }: AddWordButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <HasPermission
      permission={[PERMISSION.VOCABULARY.CREATE, PERMISSION.VOCABULARY.UPDATE]}
      mode='any'
    >
      <Button
        variant={variant}
        size='touch'
        onClick={() => setOpen(true)}
        disabled={question.status === CONTENT_STATUS.DRAFT}
      >
        <Plus />
        Thêm từ
      </Button>
      <VocabularyFormDialog
        open={open}
        onOpenChange={setOpen}
        questionId={question.id}
      />
    </HasPermission>
  )
}

/** The words that a question suggests to the learner. */
export function QuestionWordTable({ question }: { question: QuestionType }) {
  const { paramsObj } = useQueryParams()
  const { data, isLoading, isError, refetch } = useVocabularyListQuery({
    questionId: question.id,
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  })
  const unlinkMutation = useUnlinkWordMutation()

  const { request, confirmProps } = useConfirmAction<AdminVocabulary>({
    describe: (word) => ({
      title: `Gỡ “${word.text}” khỏi câu này?`,
      description: 'Từ vẫn còn trong kho và ở các câu khác.',
      confirmLabel: 'Gỡ',
      success: `Đã gỡ “${word.text}”`,
      failure: 'Chưa gỡ được từ này. Bạn thử lại nhé.',
    }),
    run: (word) =>
      unlinkMutation.mutateAsync({ id: word.id, questionId: question.id }),
  })

  return (
    <>
      <DataTable
        columns={[
          ...getWordColumns({ showPaused: true }),
          {
            id: 'actions',
            header: <span className='sr-only'>Thao tác</span>,
            cell: (word) => (
              <HasPermission permission={PERMISSION.VOCABULARY.UPDATE}>
                <Button
                  variant='ghost'
                  size='icon-touch'
                  aria-label={`Gỡ ${word.text}`}
                  onClick={() => request(word)}
                >
                  <X />
                </Button>
              </HasPermission>
            ),
          },
        ]}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        emptyIcon={<BookA />}
        emptyTitle='Câu này chưa có từ vựng'
        emptyDescription={
          question.status === CONTENT_STATUS.DRAFT
            ? 'Kích hoạt câu hỏi trước rồi thêm từ.'
            : 'Chọn từ có sẵn, thêm từ mới hoặc nhập từ JSON.'
        }
      />
      <ConfirmDialog {...confirmProps} />
    </>
  )
}
