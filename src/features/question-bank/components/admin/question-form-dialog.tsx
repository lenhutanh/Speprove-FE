'use client'

import { Form, FormSelect, FormTextarea } from '@/components/form'
import { ImportJsonPanel } from '@/components/shared/import-json-panel'
import { SearchSelect } from '@/components/shared/search-select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  CONTENT_DIFFICULTY,
  PART2_CATEGORY_OPTIONS,
  PART_KIND,
  type ContentDifficulty,
  type Part2Category,
  type PartKind,
} from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useDebounce, usePermission } from '@/hooks'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch, type Resolver } from 'react-hook-form'
import { toast } from 'sonner'
import {
  ADD_MODE,
  BANK_PICKER_LIMIT,
  CONTENT_DIFFICULTY_OPTIONS,
  IMPORT_FILE_MAX_BYTES,
  QUESTION_LIMITS,
  type AddMode,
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
import { joinBulletLines, splitBulletLines } from '../../question-bank.util'

const PART_LABEL: Record<PartKind, string> = {
  [PART_KIND.ONE]: 'Part 1',
  [PART_KIND.TWO]: 'Part 2 (Cue card)',
  [PART_KIND.THREE]: 'Part 3',
}

const SAMPLES = {
  [PART_KIND.ONE]: JSON.stringify(
    ['Do you work or are you a student?', 'Why did you choose that?'],
    null,
    2,
  ),
  [PART_KIND.TWO]: JSON.stringify(
    [
      {
        content: 'Describe a place you like to visit.',
        category: 'PLACE',
        difficulty: 'MEDIUM',
        bulletPoints: ['where it is', 'what you do there'],
      },
    ],
    null,
    2,
  ),
  [PART_KIND.THREE]: JSON.stringify(
    ['Why do people enjoy reading?', 'How has reading changed over time?'],
    null,
    2,
  ),
} as const

interface FormFields {
  part: PartKind
  content: string
  topicId: string
  parentId: string
  category?: Part2Category
  difficulty: ContentDifficulty
  bulletPoints: string
}

export interface QuestionFormParent {
  id: string
  label: string
}

interface QuestionFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  question?: QuestionType | null
  initialPart?: PartKind
  lockedTopic?: QuestionFormParent
  lockedCueCard?: QuestionFormParent
}

const emptyValues = (part: PartKind): FormFields => ({
  part,
  content: '',
  topicId: '',
  parentId: '',
  difficulty: CONTENT_DIFFICULTY.MEDIUM,
  bulletPoints: '',
})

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
      bulletPoints: splitBulletLines(values.bulletPoints),
    }
  }
  return { part: 3, content, parentId: values.parentId }
}

export function QuestionFormDialog({
  open,
  onOpenChange,
  question,
  initialPart = PART_KIND.ONE,
  lockedTopic,
  lockedCueCard,
}: QuestionFormDialogProps) {
  const isEdit = Boolean(question)
  const { can } = usePermission()
  const canListTopics = can(PERMISSION.TOPIC.LIST)

  const createMutation = useCreateQuestionMutation()
  const updateMutation = useUpdateQuestionMutation()
  const importMutation = useImportQuestionsMutation()
  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const startPart = lockedTopic
    ? PART_KIND.ONE
    : lockedCueCard
      ? PART_KIND.THREE
      : initialPart

  const form = useForm<FormFields>({
    resolver: zodResolver(
      isEdit ? updateQuestionSchema : questionSchema,
    ) as unknown as Resolver<FormFields>,
    values: question
      ? {
          part: question.part,
          content: question.content,
          topicId: question.topicId ?? '',
          parentId: question.parentId ?? '',
          category: question.category,
          difficulty: question.difficulty ?? CONTENT_DIFFICULTY.MEDIUM,
          bulletPoints: joinBulletLines(question.bulletPoints),
        }
      : {
          ...emptyValues(startPart),
          topicId: lockedTopic?.id ?? '',
          parentId: lockedCueCard?.id ?? '',
        },
  })

  const part = useWatch({ control: form.control, name: 'part' })
  const topicId = useWatch({ control: form.control, name: 'topicId' })
  const parentId = useWatch({ control: form.control, name: 'parentId' })
  const { dirtyFields, isDirty } = form.formState
  const isLocked = Boolean(lockedTopic || lockedCueCard)

  const [mode, setMode] = useState<AddMode>(ADD_MODE.SINGLE)
  const [topicSearch, setTopicSearch] = useState('')
  const [cueCardSearch, setCueCardSearch] = useState('')
  const [pickedLabels, setPickedLabels] = useState<
    Partial<Record<'topicId' | 'parentId', string>>
  >({})
  const debouncedTopicSearch = useDebounce(topicSearch, 500)
  const debouncedCueCardSearch = useDebounce(cueCardSearch, 500)

  const importParentId = part === PART_KIND.ONE ? topicId : parentId

  const topicsQuery = useTopicListQuery(
    { search: debouncedTopicSearch || undefined, limit: BANK_PICKER_LIMIT },
    open && !isEdit && !lockedTopic && part === PART_KIND.ONE && canListTopics,
  )
  const cueCardsQuery = useQuestionListQuery(
    {
      part: PART_KIND.TWO,
      search: debouncedCueCardSearch || undefined,
      limit: BANK_PICKER_LIMIT,
    },
    open && !isEdit && !lockedCueCard && part === PART_KIND.THREE,
  )

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    if (!nextOpen) {
      form.reset()
      setTopicSearch('')
      setCueCardSearch('')
      setPickedLabels({})
      setMode(ADD_MODE.SINGLE)
    }
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: FormFields) => {
    if (question) {
      const body: UpdateQuestionPayload = {}
      if (dirtyFields.content) body.content = values.content.trim()
      if (dirtyFields.category && values.category) {
        body.category = values.category
      }
      if (dirtyFields.difficulty) body.difficulty = values.difficulty
      if (dirtyFields.bulletPoints) {
        body.bulletPoints = splitBulletLines(values.bulletPoints)
      }
      const res = await updateMutation.mutateAsync({ id: question.id, body })
      toast.success(res.message || 'Cập nhật câu hỏi thành công')
    } else {
      const res = await createMutation.mutateAsync(buildPayload(values))
      toast.success(res.message || 'Đã thêm câu hỏi dưới dạng bản nháp')
    }
    handleOpenChange(false)
  }

  const importAndReport = async (payload: ImportQuestionsPayload) => {
    const { created, reused } = (await importMutation.mutateAsync(payload)).data
    return `Đã tạo ${created} câu nháp mới, dùng lại ${reused} câu đã có (giữ nguyên trạng thái và độ khó). Kích hoạt các câu nháp để dùng.`
  }

  const importContents = (contents: string[]) =>
    importAndReport(
      part === PART_KIND.ONE
        ? { part: 1, topicId: importParentId, contents }
        : { part: 3, parentId: importParentId, contents },
    )

  const partOptions = Object.values(PART_KIND).map((value) => ({
    label: PART_LABEL[value],
    value,
    disabled: value === PART_KIND.ONE && !canListTopics && !lockedTopic,
  }))

  const parentError = (name: 'topicId' | 'parentId') =>
    form.formState.errors[name]?.message

  const pickParent = (
    name: 'topicId' | 'parentId',
    option: { id: string; label: string },
  ) => {
    form.setValue(name, option.id, { shouldValidate: true, shouldDirty: true })
    setPickedLabels((labels) => ({ ...labels, [name]: option.label }))
  }

  const parentName = part === PART_KIND.ONE ? 'chủ đề' : 'cue card'

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Cập nhật nội dung câu hỏi. Phần và chủ đề không thể đổi.'
              : 'Chọn phần và nơi câu hỏi thuộc về, rồi thêm một câu hoặc nhập nhiều câu từ JSON.'}
          </DialogDescription>
        </DialogHeader>

        <Form form={form} onSubmit={onSubmit} className='min-w-0 space-y-4'>
          {isEdit ? (
            <dl className='bg-muted/40 grid grid-cols-2 gap-3 rounded-lg p-3 text-sm'>
              <div>
                <dt className='text-muted-foreground text-xs'>Phần</dt>
                <dd className='font-medium'>{PART_LABEL[part]}</dd>
              </div>
              {(question?.topicName || question?.parentContent) && (
                <div className='min-w-0'>
                  <dt className='text-muted-foreground text-xs'>
                    {part === PART_KIND.ONE ? 'Chủ đề' : 'Cue card'}
                  </dt>
                  <dd className='truncate font-medium'>
                    {question.topicName ?? question.parentContent}
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <FormSelect
              control={form.control}
              name='part'
              label='Phần'
              options={partOptions}
              valueAsNumber
              disabled={isLocked}
              required
            />
          )}

          {!isEdit && part === PART_KIND.ONE && (
            <SearchSelect
              id='question-topic'
              label='Chủ đề'
              required
              value={topicId || undefined}
              selectedLabel={lockedTopic?.label ?? pickedLabels.topicId}
              options={(topicsQuery.data?.data ?? []).map((topic) => ({
                id: topic.id,
                label: topic.name,
              }))}
              search={topicSearch}
              onSearchChange={setTopicSearch}
              onSelect={(option) => pickParent('topicId', option)}
              isLoading={topicsQuery.isLoading}
              disabled={Boolean(lockedTopic)}
              placeholder='Tìm và chọn chủ đề'
              emptyText='Không tìm thấy chủ đề.'
              error={parentError('topicId')}
            />
          )}

          {!isEdit && part === PART_KIND.THREE && (
            <SearchSelect
              id='question-cue-card'
              label='Cue card'
              required
              value={parentId || undefined}
              selectedLabel={lockedCueCard?.label ?? pickedLabels.parentId}
              options={(cueCardsQuery.data?.data ?? []).map((card) => ({
                id: card.id,
                label: card.content,
              }))}
              search={cueCardSearch}
              onSearchChange={setCueCardSearch}
              onSelect={(option) => pickParent('parentId', option)}
              isLoading={cueCardsQuery.isLoading}
              disabled={Boolean(lockedCueCard)}
              placeholder='Tìm và chọn cue card'
              emptyText='Không tìm thấy cue card.'
              error={parentError('parentId')}
            />
          )}

          <Tabs
            value={mode}
            onValueChange={(value) => setMode(value as AddMode)}
          >
            {!isEdit && (
              <TabsList>
                <TabsTrigger value={ADD_MODE.SINGLE}>Thêm một câu</TabsTrigger>
                <TabsTrigger value={ADD_MODE.JSON}>Nhập từ JSON</TabsTrigger>
              </TabsList>
            )}

            <TabsContent value={ADD_MODE.SINGLE} className='space-y-4 pt-2'>
              <FormTextarea
                control={form.control}
                name='content'
                label={part === PART_KIND.TWO ? 'Nội dung cue card' : 'Câu hỏi'}
                rows={3}
                maxLength={QUESTION_LIMITS.CONTENT_MAX}
                required
              />

              {part === PART_KIND.TWO && (
                <>
                  <FormSelect
                    control={form.control}
                    name='category'
                    label='Nhóm'
                    placeholder='Chọn nhóm'
                    options={Object.values(PART2_CATEGORY_OPTIONS)}
                    required
                  />
                  <FormSelect
                    control={form.control}
                    name='difficulty'
                    label='Độ khó'
                    options={CONTENT_DIFFICULTY_OPTIONS}
                    required
                  />
                  <FormTextarea
                    control={form.control}
                    name='bulletPoints'
                    label='Gợi ý (mỗi dòng một gợi ý)'
                    rows={4}
                    description={`Tối đa ${QUESTION_LIMITS.BULLETS_MAX} gợi ý, mỗi gợi ý tối đa ${QUESTION_LIMITS.BULLET_MAX} ký tự`}
                  />
                </>
              )}

              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => handleOpenChange(false)}
                  disabled={isSubmitting}
                >
                  Huỷ
                </Button>
                <Button
                  type='submit'
                  disabled={isSubmitting || (isEdit && !isDirty)}
                >
                  {isSubmitting && <Loader2 className='size-4 animate-spin' />}
                  {isEdit ? 'Lưu thay đổi' : 'Thêm câu hỏi'}
                </Button>
              </DialogFooter>
            </TabsContent>

            {!isEdit && part === PART_KIND.TWO && (
              <TabsContent value={ADD_MODE.JSON} className='pt-2'>
                <ImportJsonPanel
                  onClose={() => handleOpenChange(false)}
                  sample={SAMPLES[PART_KIND.TWO]}
                  placeholder='[{ "content": "Describe a place...", "category": "PLACE", "difficulty": "MEDIUM", "bulletPoints": ["where it is"] }]'
                  submitLabel='Nhập cue card'
                  maxBytes={IMPORT_FILE_MAX_BYTES}
                  schema={importCueCardsSchema}
                  summarize={(items) => (
                    <Badge variant='secondary'>
                      {items.length} cue card (tối đa{' '}
                      {QUESTION_LIMITS.IMPORT_MAX})
                    </Badge>
                  )}
                  onSubmit={(cueCards) =>
                    importAndReport({ part: 2, cueCards })
                  }
                />
              </TabsContent>
            )}

            {!isEdit && part !== PART_KIND.TWO && (
              <TabsContent value={ADD_MODE.JSON} className='pt-2'>
                <ImportJsonPanel
                  key={importParentId}
                  onClose={() => handleOpenChange(false)}
                  sample={
                    SAMPLES[
                      part as typeof PART_KIND.ONE | typeof PART_KIND.THREE
                    ]
                  }
                  placeholder='["Câu hỏi 1?", "Câu hỏi 2?"]'
                  submitLabel='Nhập câu hỏi'
                  maxBytes={IMPORT_FILE_MAX_BYTES}
                  disabledReason={
                    importParentId
                      ? undefined
                      : `Chọn ${parentName} ở trên trước khi nhập.`
                  }
                  schema={importQuestionsSchema}
                  summarize={(items) => (
                    <Badge variant='secondary'>
                      {items.length} câu hỏi (tối đa{' '}
                      {QUESTION_LIMITS.IMPORT_MAX})
                    </Badge>
                  )}
                  onSubmit={importContents}
                />
              </TabsContent>
            )}
          </Tabs>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
