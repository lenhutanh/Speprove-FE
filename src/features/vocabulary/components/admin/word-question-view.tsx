'use client'

import { BankPickerDialog } from '@/components/shared/bank-picker-dialog'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { DetailState } from '@/components/shared/detail-state'
import {
  FilterBar,
  FilterSelect,
  OptionSelect,
} from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowLink } from '@/components/shared/row-link'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import {
  CONTENT_STATUS,
  DEFAULT_PAGE_SIZE,
  ErrorCodes,
  PART_KIND,
} from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { getQuestionHref } from '@/features/question-bank/components/admin/question-columns'
import {
  CONTENT_STATUS_OPTIONS,
  PART_OPTIONS,
} from '@/features/question-bank/question-bank.constants'
import { useQuestionListQuery } from '@/features/question-bank/question-bank.query'
import type { QuestionType } from '@/features/question-bank/question-bank.type'
import { parsePage } from '@/features/question-bank/question-bank.util'
import { useDebounce, useQueryParams } from '@/hooks'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import route from '@/routes'
import { describeFailure } from '@/utils/failure-text.util'
import { MessageCircleQuestion, Pencil, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  VOCABULARY_STATUS,
  VOCABULARY_TYPE_LABEL,
} from '../../vocabulary.constants'
import {
  useLinkWordsMutation,
  useUnlinkWordMutation,
  useVocabularyDetailQuery,
  useWordQuestionsQuery,
} from '../../vocabulary.query'
import type { AdminVocabulary } from '../../vocabulary.type'
import { VocabularyFormDialog } from './vocabulary-form-dialog'

const BACK = { href: route.adminVocabularies, label: 'Mọi từ' }
const FILTER_KEYS = ['search', 'part', 'status'] as const

const findPart = (value?: string) =>
  Object.values(PART_KIND).find((part) => String(part) === value)

export function WordQuestionView({ wordId }: { wordId: string }) {
  const { data: wordData, isLoading: isWordLoading } =
    useVocabularyDetailQuery(wordId)
  const { paramsObj } = useQueryParams()
  const { data, isLoading, isError, refetch } = useWordQuestionsQuery(wordId, {
    search: paramsObj.search?.trim() || undefined,
    part: findPart(paramsObj.part),
    status: Object.values(CONTENT_STATUS).find(
      (item) => item === paramsObj.status,
    ),
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  })
  const unlinkMutation = useUnlinkWordMutation()

  const [editOpen, setEditOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)

  const word = wordData?.data

  const { request, confirmProps } = useConfirmAction<QuestionType>({
    describe: () => ({
      title: `Gỡ “${word?.text ?? ''}” khỏi câu này?`,
      description: 'Câu hỏi và từ đều vẫn còn trong kho.',
      confirmLabel: 'Gỡ',
      success: 'Đã gỡ từ khỏi câu hỏi',
      failure: 'Chưa gỡ được. Bạn thử lại nhé.',
    }),
    run: (question) =>
      unlinkMutation.mutateAsync({ id: wordId, questionId: question.id }),
  })

  if (!word) {
    return <DetailState isLoading={isWordLoading} noun='từ' back={BACK} />
  }

  const columns: DataTableColumn<QuestionType>[] = [
    {
      id: 'content',
      header: 'Câu hỏi đang gắn từ này',
      cell: (question) => (
        <RowLink href={getQuestionHref(question)}>{question.content}</RowLink>
      ),
    },
    {
      id: 'part',
      header: 'Part',
      wideOnly: true,
      cell: (question) => `Part ${question.part}`,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (question) => <StatusBadge status={question.status} />,
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (question) => (
        <HasPermission permission={PERMISSION.VOCABULARY.UPDATE}>
          <Button
            variant='ghost'
            size='icon-touch'
            aria-label={`Gỡ khỏi ${question.content}`}
            onClick={() => request(question)}
          >
            <X />
          </Button>
        </HasPermission>
      ),
    },
  ]

  const facts = [VOCABULARY_TYPE_LABEL[word.type], word.cefr]
    .filter(Boolean)
    .join(', ')
  const paused =
    word.status === VOCABULARY_STATUS.INACTIVE
      ? ' Đang tạm dừng, người học không thấy.'
      : ''

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title={word.text}
        description={`${facts}. ${word.meaning}.${paused}`}
        back={BACK}
        actions={
          <HasPermission permission={PERMISSION.VOCABULARY.UPDATE}>
            <Button
              variant='outline'
              size='touch'
              onClick={() => setEditOpen(true)}
            >
              <Pencil />
              Sửa từ
            </Button>
            <Button size='touch' onClick={() => setPickerOpen(true)}>
              <Plus />
              Gắn thêm câu hỏi
            </Button>
          </HasPermission>
        }
      />

      <FilterBar searchPlaceholder='Tìm theo nội dung câu hỏi'>
        <FilterSelect
          param='part'
          label='Part'
          allLabel='Mọi part'
          options={PART_OPTIONS}
        />
        <FilterSelect
          param='status'
          label='Trạng thái'
          allLabel='Mọi trạng thái'
          options={CONTENT_STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun='câu hỏi'
        filterKeys={FILTER_KEYS}
        emptyIcon={<MessageCircleQuestion />}
        emptyTitle='Từ này chưa gắn câu nào'
        emptyDescription='Gắn vào câu hỏi thì người học mới thấy từ này.'
      />

      <VocabularyFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        word={word}
      />
      <LinkQuestionDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        word={word}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}

interface LinkQuestionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  word: AdminVocabulary
}

function LinkQuestionDialog({
  open,
  onOpenChange,
  word,
}: LinkQuestionDialogProps) {
  const [search, setSearch] = useState('')
  const [part, setPart] = useState<string>()
  const [page, setPage] = useState(1)
  const { data, isLoading } = useQuestionListQuery(
    {
      search: useDebounce(search, 500) || undefined,
      part: findPart(part),
      page,
      limit: DEFAULT_PAGE_SIZE,
    },
    open,
  )
  const linkMutation = useLinkWordsMutation()

  const linkQuestions = async (questionIds: string[]) => {
    try {
      const { linked } = (
        await linkMutation.mutateAsync({
          vocabularyIds: [word.id],
          questionIds,
        })
      ).data
      toast.success(`Đã gắn vào ${linked} câu`)
      onOpenChange(false)
    } catch (error) {
      toast.error(
        describeFailure(error, 'Chưa gắn được. Bạn thử lại nhé.', {
          [ErrorCodes.BUSINESS_RULE_VIOLATION]:
            'Chưa gắn được: từ này đã gắn quá nhiều câu, hoặc có câu còn là bản nháp.',
        }),
      )
    }
  }

  return (
    <BankPickerDialog
      open={open}
      onOpenChange={onOpenChange}
      title='Gắn thêm câu hỏi'
      searchPlaceholder='Tìm theo nội dung câu hỏi'
      filter={
        <OptionSelect
          label='Part'
          allLabel='Mọi part'
          options={PART_OPTIONS}
          value={part}
          onChange={(value) => {
            setPart(value)
            setPage(1)
          }}
        />
      }
      options={(data?.data ?? []).map((question) => ({
        id: question.id,
        label: question.content,
        meta: `Part ${question.part}`,
        disabledReason:
          question.status === CONTENT_STATUS.DRAFT
            ? `Part ${question.part}, bản nháp nên chưa gắn được`
            : undefined,
      }))}
      existingIds={new Set(word.questionIds)}
      existingLabel='Đã gắn từ này'
      isLoading={isLoading}
      isSubmitting={linkMutation.isPending}
      searchValue={search}
      onSearchChange={(value) => {
        setSearch(value)
        setPage(1)
      }}
      meta={data?.meta}
      onPageChange={setPage}
      submitLabel={(count) => (count > 0 ? `Gắn ${count} câu` : 'Gắn câu hỏi')}
      onConfirm={linkQuestions}
    />
  )
}
