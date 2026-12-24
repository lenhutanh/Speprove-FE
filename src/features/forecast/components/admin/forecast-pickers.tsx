'use client'

import {
  BankPickerPanel,
  type BankPickerOption,
} from '@/components/shared/bank-picker-dialog'
import { OptionSelect } from '@/components/shared/filter-bar'
import { FormDialog } from '@/components/shared/form-dialog'
import {
  CONTENT_STATUS,
  ErrorCodes,
  PART2_CATEGORY_OPTIONS,
  PART_KIND,
  type Part2Category,
} from '@/constants'
import {
  BANK_PICKER_LIMIT,
  CONTENT_DIFFICULTY_LABEL,
} from '@/features/question-bank/question-bank.constants'
import {
  useQuestionListQuery,
  useTopicListQuery,
} from '@/features/question-bank/question-bank.query'
import type { QuestionType } from '@/features/question-bank/question-bank.type'
import { describeFailure } from '@/utils/failure-text.util'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { FORECAST_LIMITS } from '../../forecast.constants'
import {
  useAdminForecastQuestions,
  useAdminForecastTopics,
  useImportForecastQuestionsMutation,
  useImportForecastTopicsMutation,
} from '../../forecast.queries'
import type { ImportQuestionsPayload } from '../../forecast.types'
import { useBankSearch } from '../../hooks/use-bank-search'

const EXISTING_LABEL = 'Đã có trong bộ đề'

const saveToForecast = async (
  save: () => Promise<unknown>,
  success: string,
) => {
  try {
    await save()
    toast.success(success)
    return true
  } catch (error) {
    toast.error(
      describeFailure(error, 'Chưa thêm được. Bạn thử lại nhé.', {
        [ErrorCodes.BUSINESS_RULE_VIOLATION]:
          'Chưa thêm được: phần này đã đủ số lượng cho phép.',
      }),
    )
    return false
  }
}

interface PickerProps {
  forecastId: string
  onClose: () => void
}

interface PickerDialogProps {
  forecastId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddTopicsDialog({
  open,
  onOpenChange,
  forecastId,
}: PickerDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title='Thêm chủ đề Part 1'
    >
      <TopicPicker
        forecastId={forecastId}
        onClose={() => onOpenChange(false)}
      />
    </FormDialog>
  )
}

function TopicPicker({ forecastId, onClose }: PickerProps) {
  const { query, pickerProps } = useBankSearch()
  const bankQuery = useTopicListQuery({
    ...query,
    status: CONTENT_STATUS.ACTIVE,
    limit: BANK_PICKER_LIMIT,
  })
  const linkedQuery = useAdminForecastTopics({
    forecastId,
    limit: FORECAST_LIMITS.TOPICS_MAX,
  })
  const importMutation = useImportForecastTopicsMutation(forecastId)

  return (
    <BankPickerPanel
      {...pickerProps}
      searchPlaceholder='Tìm chủ đề'
      options={(bankQuery.data?.data ?? []).map(
        ({ id, name, questionCount }) => ({
          id,
          label: name,
          meta:
            questionCount === undefined
              ? undefined
              : `${questionCount} câu hỏi trong kho`,
        }),
      )}
      existingIds={new Set(linkedQuery.data?.data.map(({ topic }) => topic.id))}
      existingLabel={EXISTING_LABEL}
      isLoading={bankQuery.isLoading || linkedQuery.isLoading}
      isSubmitting={importMutation.isPending}
      meta={bankQuery.data?.meta}
      note='Chỉ hiện chủ đề đang hoạt động. Thêm xong, mở từng chủ đề để chọn câu hỏi.'
      submitLabel={(count) => (count ? `Thêm ${count} chủ đề` : 'Thêm chủ đề')}
      onConfirm={async (topics) => {
        const isSaved = await saveToForecast(
          () => importMutation.mutateAsync({ topics }),
          `Đã thêm ${topics.length} chủ đề`,
        )
        if (isSaved) onClose()
      }}
    />
  )
}

export function AddCueCardsDialog({
  open,
  onOpenChange,
  forecastId,
}: PickerDialogProps) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title='Thêm cue card'>
      <CueCardPicker
        forecastId={forecastId}
        onClose={() => onOpenChange(false)}
      />
    </FormDialog>
  )
}

function CueCardPicker(props: PickerProps) {
  const [category, setCategory] = useState<Part2Category>()

  return (
    <QuestionPicker
      {...props}
      scope={{ part: PART_KIND.TWO }}
      category={category}
      noun='cue card'
      describe={({ category: kind, difficulty }) =>
        [
          kind && PART2_CATEGORY_OPTIONS[kind].label,
          difficulty &&
            `mức ${CONTENT_DIFFICULTY_LABEL[difficulty].toLowerCase()}`,
        ]
          .filter(Boolean)
          .join(', ')
      }
      renderFilter={(resetPage) => (
        <OptionSelect
          label='Loại cue card'
          allLabel='Mọi loại'
          options={Object.values(PART2_CATEGORY_OPTIONS)}
          value={category}
          onChange={(next) => {
            setCategory(next as Part2Category | undefined)
            resetPage()
          }}
        />
      )}
    />
  )
}

/** Where the picked questions go: a topic of the forecast or a cue card of it. */
type QuestionPickerScope =
  | {
      part: typeof PART_KIND.ONE
      topicId: string
      forecastTopicId: string
    }
  | { part: typeof PART_KIND.TWO }
  | { part: typeof PART_KIND.THREE; parentId: string }

interface AddQuestionsDialogProps extends PickerDialogProps {
  title: string
  scope: QuestionPickerScope
}

export function AddQuestionsDialog({
  open,
  onOpenChange,
  title,
  forecastId,
  scope,
}: AddQuestionsDialogProps) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={title}>
      <QuestionPicker
        forecastId={forecastId}
        scope={scope}
        noun='câu'
        onClose={() => onOpenChange(false)}
      />
    </FormDialog>
  )
}

interface QuestionPickerProps extends PickerProps {
  scope: QuestionPickerScope
  category?: Part2Category
  noun: string
  describe?: (question: QuestionType) => string
  renderFilter?: (resetPage: () => void) => ReactNode
}

function QuestionPicker({
  forecastId,
  scope,
  category,
  noun,
  describe,
  renderFilter,
  onClose,
}: QuestionPickerProps) {
  const { query, resetPage, pickerProps } = useBankSearch()
  const { part } = scope

  const bankQuery = useQuestionListQuery({
    ...query,
    part,
    category,
    ...(part === PART_KIND.ONE && { topicId: scope.topicId }),
    ...(part === PART_KIND.THREE && { parentId: scope.parentId }),
    status: CONTENT_STATUS.ACTIVE,
    limit: BANK_PICKER_LIMIT,
  })
  const linkedQuery = useAdminForecastQuestions({
    forecastId,
    part,
    ...(part === PART_KIND.ONE && { forecastTopicId: scope.forecastTopicId }),
    ...(part === PART_KIND.THREE && { parentId: scope.parentId }),
    limit: FORECAST_LIMITS.CUE_CARDS_MAX,
  })
  const importMutation = useImportForecastQuestionsMutation()

  const options: BankPickerOption[] = (bankQuery.data?.data ?? []).map(
    (question) => ({
      id: question.id,
      label: question.content,
      meta: describe?.(question),
    }),
  )

  const save = async (questionIds: string[]) => {
    const payload: ImportQuestionsPayload = {
      forecastId,
      part,
      questionIds,
      ...(part === PART_KIND.ONE && { forecastTopicId: scope.forecastTopicId }),
    }
    const isSaved = await saveToForecast(
      () => importMutation.mutateAsync(payload),
      `Đã thêm ${questionIds.length} ${noun}`,
    )
    if (isSaved) onClose()
  }

  return (
    <BankPickerPanel
      {...pickerProps}
      searchPlaceholder={
        part === PART_KIND.TWO ? 'Tìm cue card' : 'Tìm câu hỏi'
      }
      filter={renderFilter?.(resetPage)}
      options={options}
      existingIds={
        new Set(linkedQuery.data?.data.map(({ questionId }) => questionId))
      }
      existingLabel={EXISTING_LABEL}
      isLoading={bankQuery.isLoading || linkedQuery.isLoading}
      isSubmitting={importMutation.isPending}
      meta={bankQuery.data?.meta}
      submitLabel={(count) =>
        count ? `Thêm ${count} ${noun}` : `Thêm ${noun}`
      }
      onConfirm={save}
    />
  )
}
