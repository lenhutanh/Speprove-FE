'use client'

import { BankPickerPanel } from '@/components/shared/bank-picker-dialog'
import { BANK_PICKER_LIMIT } from '@/features/question-bank/question-bank.constants'
import { useDebounce } from '@/hooks'
import { useState } from 'react'
import { toast } from 'sonner'
import { VOCABULARY_TYPE_LABEL } from '../../vocabulary.constants'
import {
  useLinkWordsMutation,
  useVocabularyListQuery,
} from '../../vocabulary.query'

export function VocabularyPickerPanel({
  questionId,
  onClose,
}: {
  questionId: string
  onClose: () => void
}) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebounce(search, 500)
  const { data, isLoading } = useVocabularyListQuery({
    search: debouncedSearch || undefined,
    page,
    limit: BANK_PICKER_LIMIT,
  })
  const linkMutation = useLinkWordsMutation()
  const words = data?.data ?? []

  const linkWords = async (vocabularyIds: string[]) => {
    try {
      const { linked } = (
        await linkMutation.mutateAsync({
          vocabularyIds,
          questionIds: [questionId],
        })
      ).data
      toast.success(`Đã gắn ${linked} từ vào câu hỏi`)
      onClose()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể gắn từ vựng',
      )
    }
  }

  return (
    <BankPickerPanel
      searchPlaceholder='Tìm trong kho từ...'
      options={words.map((word) => ({
        id: word.id,
        label: word.text,
        meta: (
          <span className='text-muted-foreground text-xs'>
            {VOCABULARY_TYPE_LABEL[word.type]} · {word.meaning}
          </span>
        ),
      }))}
      existingIds={
        new Set(
          words
            .filter((word) => word.questionIds.includes(questionId))
            .map((word) => word.id),
        )
      }
      isLoading={isLoading}
      isSubmitting={linkMutation.isPending}
      searchValue={search}
      onSearchChange={(value) => {
        setSearch(value)
        setPage(1)
      }}
      meta={data?.meta}
      onPageChange={setPage}
      onConfirm={linkWords}
      onCancel={onClose}
    />
  )
}
