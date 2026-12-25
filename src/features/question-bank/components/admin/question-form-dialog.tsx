'use client'

import { Form, FormSelect, FormTextarea } from '@/components/form'
import {
  FormDialog,
  FormNote,
  FormSubmit,
} from '@/components/shared/form-dialog'
import { ImportJsonPanel } from '@/components/shared/import-json-panel'
import { SearchSelect } from '@/components/shared/search-select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  CONTENT_DIFFICULTY,
  CONTENT_STATUS,
  ErrorCodes,
  PART2_CATEGORY_OPTIONS,
  PART_KIND,
  type ContentDifficulty,
  type Part2Category,
  type PartKind,
} from '@/constants'
import { useDebounce } from '@/hooks'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { toast } from 'sonner'
import { useThemeOptions } from '../../hooks/use-theme-options'
import {
  ADD_MODE,
  BANK_PICKER_LIMIT,
  CONTENT_DIFFICULTY_OPTIONS,
  DRAFT_NOTE,
  IMPORT_FILE_MAX_BYTES,
  NO_THEME,
  QUESTION_LIMITS,
  WRONG_THEME_CODE,
} from '../../question-bank.constants'
import {
  useCreateQuestionMutation,
  useImportQuestionsMutation,
  useQuestionListQuery,
  useTopicListQuery,
  useUpdateQuestionMutation,
} from '../../question-bank.query'
import {
  importCueCardsSchema,
  importQuestionsSchema,
  questionSchema,
  updateQuestionSchema,
} from '../../question-bank.schema'
import type {
  CreateQuestionPayload,
  ImportQuestionsPayload,
  QuestionType,
  UpdateQuestionPayload,
} from '../../question-bank.type'
import {
  joinBulletLines,
  splitBulletLines,
  toThemeId,
} from '../../question-bank.util'

const CUE_CARD_SAMPLE = JSON.stringify(
  [
    {
      content: 'Describe a place you like to visit',
      category: 'PLACE',
      difficulty: 'MEDIUM',
      bulletPoints: ['where it is', 'what you do there'],
    },
  ],
  null,
  2,
)

const QUESTION_SAMPLES = {
  [PART_KIND.ONE]: JSON.stringify(
    ['Do you enjoy cooking?', 'Who usually cooks in your home?'],
    null,
    2,
  ),
  [PART_KIND.THREE]: JSON.stringify(
    ['Why do people enjoy reading?', 'How has reading changed over time?'],
    null,
    2,
  ),
}

const CONTENT_LABEL: Record<PartKind, string> = {
  [PART_KIND.ONE]: 'Câu hỏi Part 1',
  [PART_KIND.TWO]: 'Đề bài cue card Part 2',
  [PART_KIND.THREE]: 'Câu hỏi Part 3',
}

const PATH_NOTE =
  'Độ khó và chủ đề lớn dùng để xếp lộ trình. Người học không thấy độ khó.'

/** The topic of a Part 1 question, or the cue card of a Part 3 question. */
export interface QuestionParent {
  id: string
  label: string
}

interface FormFields {
  part: PartKind
  content: string
  topicId: string
  parentId: string
  category?: Part2Category
  difficulty: ContentDifficulty
  themeId: string
  bulletPoints: string
}

interface QuestionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  part: PartKind
  question?: QuestionType
  /** Where a new question goes, when the page already shows it */
  parent?: QuestionParent
}

export function QuestionFormDialog({
  open,
  onOpenChange,
  part,
  question,
  parent,
}: QuestionFormDialogProps) {
  const title = question
    ? part === PART_KIND.TWO
      ? 'Sửa cue card'
      : 'Sửa câu hỏi'
    : 'Thêm câu hỏi'

  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={title}>
      <QuestionFields
        part={part}
        question={question}
        parent={parent}
        onClose={() => onOpenChange(false)}
      />
    </FormDialog>
  )
}

const getOwnParent = (question?: QuestionType): QuestionParent | undefined => {
  if (question?.topicId) {
    return { id: question.topicId, label: question.topicName ?? '' }
  }
  if (question?.parentId) {
    return { id: question.parentId, label: question.parentContent ?? '' }
  }
}

const buildPayload = (values: FormFields): CreateQuestionPayload => {
  const content = values.content.trim()
  if (values.part === PART_KIND.ONE) {
    return { part: 1, content, topicId: values.topicId }
  }
  if (values.part === PART_KIND.TWO) {
    return {
      part: 2,
      content,
      category: values.category as Part2Category,
      difficulty: values.difficulty,
      ...(values.themeId !== NO_THEME && { themeId: values.themeId }),
      bulletPoints: splitBulletLines(values.bulletPoints),
    }
  }
  return { part: 3, content, parentId: values.parentId }
}

interface QuestionFieldsProps extends Omit<
  QuestionFormDialogProps,
  'open' | 'onOpenChange'
> {
  onClose: () => void
}

function QuestionFields({
  part,
  question,
  parent: lockedParent,
  onClose,
}: QuestionFieldsProps) {
  const createMutation = useCreateQuestionMutation()
  const updateMutation = useUpdateQuestionMutation()

  const { canChoose, formOptions } = useThemeOptions(question?.theme)

  const isCueCard = part === PART_KIND.TWO
  const parentField = part === PART_KIND.ONE ? 'topicId' : 'parentId'
  const [parent, setParent] = useState(lockedParent ?? getOwnParent(question))

  const form = useForm<FormFields>({
    resolver: zodResolver(
      question ? updateQuestionSchema : questionSchema,
    ) as unknown as Resolver<FormFields>,
    defaultValues: {
      part,
      content: question?.content ?? '',
      topicId: '',
      parentId: '',
      ...(!isCueCard && { [parentField]: parent?.id ?? '' }),
      category: question?.category,
      difficulty: question?.difficulty ?? CONTENT_DIFFICULTY.MEDIUM,
      themeId: question?.theme?.id ?? NO_THEME,
      bulletPoints: joinBulletLines(question?.bulletPoints),
    },
  })
  const { dirtyFields, isDirty, isSubmitting, errors } = form.formState

  const save = async (values: FormFields) => {
    if (question) {
      const body: UpdateQuestionPayload = {
        ...(dirtyFields.content && { content: values.content.trim() }),
        ...(dirtyFields.topicId && { topicId: values.topicId }),
        ...(dirtyFields.parentId && { parentId: values.parentId }),
        ...(dirtyFields.category && { category: values.category }),
        ...(dirtyFields.difficulty && { difficulty: values.difficulty }),
        ...(dirtyFields.themeId && { themeId: toThemeId(values.themeId) }),
        ...(dirtyFields.bulletPoints && {
          bulletPoints: splitBulletLines(values.bulletPoints),
        }),
      }
      await updateMutation.mutateAsync({ id: question.id, body })
      toast.success('Đã lưu thay đổi')
    } else {
      await createMutation.mutateAsync(buildPayload(values))
      toast.success('Đã thêm câu hỏi, đang là bản nháp')
    }
    onClose()
  }

  const parentSelect = !isCueCard && (
    <ParentSelect
      part={part}
      value={parent}
      disabled={Boolean(lockedParent)}
      error={errors[parentField]?.message}
      onSelect={(next) => {
        setParent(next)
        form.setValue(parentField, next.id, {
          shouldValidate: true,
          shouldDirty: true,
        })
      }}
    />
  )

  const singleForm = (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      describeError={(error) =>
        describeFailure(error, 'Chưa lưu được. Bạn thử lại nhé.', {
          [ErrorCodes.DUPLICATE_ENTRY]: 'Kho đã có câu này ở đúng chỗ đó rồi.',
          [ErrorCodes.BUSINESS_RULE_VIOLATION]:
            'Câu này đang nằm trong một bộ đề. Gỡ khỏi bộ đề trước rồi hãy chuyển.',
        })
      }
    >
      {parentSelect}
      <FormTextarea
        control={form.control}
        name='content'
        label={CONTENT_LABEL[part]}
        maxLength={QUESTION_LIMITS.CONTENT_MAX}
      />
      {isCueCard && (
        <>
          <FormTextarea
            control={form.control}
            name='bulletPoints'
            label={`Gợi ý, mỗi dòng một ý, tối đa ${QUESTION_LIMITS.BULLETS_MAX} ý`}
            rows={4}
          />
          <div className='grid gap-4 sm:grid-cols-2'>
            <FormSelect
              control={form.control}
              name='category'
              label='Loại'
              placeholder='Chọn loại'
              options={Object.values(PART2_CATEGORY_OPTIONS)}
            />
            <FormSelect
              control={form.control}
              name='difficulty'
              label='Độ khó'
              options={CONTENT_DIFFICULTY_OPTIONS}
            />
          </div>
          {canChoose && (
            <FormSelect
              control={form.control}
              name='themeId'
              label='Chủ đề lớn'
              options={formOptions}
            />
          )}
        </>
      )}
      {(!question || isCueCard) && (
        <FormNote>{question ? PATH_NOTE : DRAFT_NOTE}</FormNote>
      )}
      <FormSubmit
        isLoading={isSubmitting}
        disabled={Boolean(question) && !isDirty}
      >
        {question ? 'Lưu thay đổi' : 'Thêm câu hỏi'}
      </FormSubmit>
    </Form>
  )

  if (question) return singleForm

  return (
    <Tabs defaultValue={ADD_MODE.SINGLE} className='min-w-0 gap-4'>
      <TabsList variant='solid'>
        <TabsTrigger value={ADD_MODE.SINGLE}>Một câu</TabsTrigger>
        <TabsTrigger value={ADD_MODE.JSON}>Nhập từ JSON</TabsTrigger>
      </TabsList>
      <TabsContent value={ADD_MODE.SINGLE}>{singleForm}</TabsContent>
      <TabsContent value={ADD_MODE.JSON} className='space-y-4'>
        {parentSelect}
        <QuestionImport part={part} parentId={parent?.id} onClose={onClose} />
      </TabsContent>
    </Tabs>
  )
}

interface ParentSelectProps {
  part: PartKind
  value?: QuestionParent
  disabled: boolean
  error?: string
  onSelect: (parent: QuestionParent) => void
}

function ParentSelect({
  part,
  value,
  disabled,
  error,
  onSelect,
}: ParentSelectProps) {
  const isTopic = part === PART_KIND.ONE
  const [search, setSearch] = useState('')
  const query = {
    search: useDebounce(search, 500) || undefined,
    limit: BANK_PICKER_LIMIT,
  }
  const topics = useTopicListQuery(query, isTopic && !disabled)
  const cueCards = useQuestionListQuery(
    { ...query, part: PART_KIND.TWO },
    !isTopic && !disabled,
  )

  const options = isTopic
    ? (topics.data?.data ?? [])
        .filter((topic) => topic.status !== CONTENT_STATUS.DRAFT)
        .map((topic) => ({ id: topic.id, label: topic.name }))
    : (cueCards.data?.data ?? []).map((card) => ({
        id: card.id,
        label: card.content,
      }))

  return (
    <SearchSelect
      id='question-parent'
      label={isTopic ? 'Thuộc chủ đề' : 'Đi kèm cue card'}
      value={value?.id}
      selectedLabel={value?.label}
      options={options}
      search={search}
      onSearchChange={setSearch}
      onSelect={onSelect}
      isLoading={isTopic ? topics.isLoading : cueCards.isLoading}
      disabled={disabled}
      placeholder={isTopic ? 'Tìm chủ đề' : 'Tìm cue card'}
      emptyText={
        isTopic
          ? 'Không tìm thấy chủ đề đang dùng được.'
          : 'Không tìm thấy cue card.'
      }
      error={error}
    />
  )
}

interface QuestionImportProps {
  part: PartKind
  parentId?: string
  onClose: () => void
}

function QuestionImport({ part, parentId, onClose }: QuestionImportProps) {
  const importMutation = useImportQuestionsMutation()

  const send = async (payload: ImportQuestionsPayload) => {
    const { created, reused } = (await importMutation.mutateAsync(payload)).data
    return `Đã tạo ${created} câu nháp, giữ nguyên ${reused} câu đã có.`
  }

  const common = {
    onClose,
    maxBytes: IMPORT_FILE_MAX_BYTES,
    note: 'Câu đã có thì giữ nguyên, không tạo trùng.',
  }

  if (part === PART_KIND.TWO) {
    return (
      <ImportJsonPanel
        {...common}
        note={`${common.note} Muốn xếp vào chủ đề lớn thì thêm "theme" với mã trong trang Chủ đề lớn.`}
        failureByCode={{ [ErrorCodes.VALIDATION_ERROR]: WRONG_THEME_CODE }}
        sample={CUE_CARD_SAMPLE}
        schema={importCueCardsSchema}
        summarize={(cards) =>
          `${cards.length} cue card, tối đa ${QUESTION_LIMITS.IMPORT_MAX}`
        }
        submitLabel={(cards) =>
          cards ? `Nhập ${cards.length} cue card` : 'Nhập cue card'
        }
        onSubmit={(cueCards) => send({ part, cueCards })}
      />
    )
  }

  return (
    <ImportJsonPanel
      {...common}
      sample={QUESTION_SAMPLES[part]}
      schema={importQuestionsSchema}
      disabledReason={
        parentId
          ? undefined
          : `Chọn ${part === PART_KIND.ONE ? 'chủ đề' : 'cue card'} ở trên trước khi nhập.`
      }
      summarize={(contents) =>
        `${contents.length} câu, tối đa ${QUESTION_LIMITS.IMPORT_MAX}`
      }
      submitLabel={(contents) =>
        contents ? `Nhập ${contents.length} câu` : 'Nhập câu hỏi'
      }
      onSubmit={(contents) =>
        send(
          part === PART_KIND.ONE
            ? { part, topicId: parentId as string, contents }
            : { part, parentId: parentId as string, contents },
        )
      }
    />
  )
}
