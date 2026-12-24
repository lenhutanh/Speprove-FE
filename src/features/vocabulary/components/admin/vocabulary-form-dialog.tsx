'use client'

import { Form, FormInput, FormSelect } from '@/components/form'
import { BankPickerPanel } from '@/components/shared/bank-picker-dialog'
import { FormDialog, FormSubmit } from '@/components/shared/form-dialog'
import { ImportJsonPanel } from '@/components/shared/import-json-panel'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DEFAULT_PAGE_SIZE, ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useDebounce, usePermission } from '@/hooks'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  VOCABULARY_CEFR_OPTIONS,
  VOCABULARY_LIMITS,
  VOCABULARY_TYPE_OPTIONS,
} from '../../vocabulary.constants'
import {
  useCreateWordMutation,
  useImportWordsMutation,
  useLinkWordsMutation,
  useUpdateWordMutation,
  useVocabularyListQuery,
} from '../../vocabulary.query'
import {
  importWordsSchema,
  wordSchema,
  type WordFormValues,
} from '../../vocabulary.schema'
import type { AdminVocabulary, UpdateWordPayload } from '../../vocabulary.type'

const IMPORT_MAX_BYTES = 256 * 1024

const SAMPLE = JSON.stringify(
  [
    {
      text: 'unwind',
      type: 'VERB',
      cefr: 'C1',
      meaningVi: 'thư giãn',
      example: 'A walk helps me unwind.',
      ipaUs: '/ʌnˈwaɪnd/',
      ipaUk: '/ʌnˈwaɪnd/',
    },
  ],
  null,
  2,
)

const TOO_MANY_WORDS = {
  [ErrorCodes.BUSINESS_RULE_VIOLATION]:
    'Chưa gắn được: câu này còn là bản nháp, hoặc một từ đã gắn quá nhiều câu.',
}

interface VocabularyFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The word to edit; left out to add words */
  word?: AdminVocabulary | null
  /** The question that the new words are linked to */
  questionId?: string
}

export function VocabularyFormDialog({
  open,
  onOpenChange,
  word,
  questionId,
}: VocabularyFormDialogProps) {
  const { can } = usePermission()
  const canCreate = can(PERMISSION.VOCABULARY.CREATE)
  const close = () => onOpenChange(false)

  const tabs = [
    questionId &&
      can(PERMISSION.VOCABULARY.UPDATE) && {
        value: 'pick',
        label: 'Từ có sẵn',
        content: <WordPicker questionId={questionId} onClose={close} />,
      },
    canCreate && {
      value: 'single',
      label: questionId ? 'Từ mới' : 'Một từ',
      content: <WordForm questionId={questionId} onClose={close} />,
    },
    canCreate && {
      value: 'json',
      label: questionId ? 'JSON' : 'Nhập từ JSON',
      content: <WordImport questionId={questionId} onClose={close} />,
    },
  ].filter((tab) => !!tab)

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={word ? 'Sửa từ' : questionId ? 'Thêm từ cho câu này' : 'Thêm từ'}
      description={word && 'Thay đổi áp dụng cho mọi câu hỏi đang gắn từ này.'}
    >
      {word ? (
        <WordForm word={word} onClose={close} />
      ) : (
        <Tabs defaultValue={tabs[0]?.value} className='min-w-0 gap-4'>
          <TabsList variant='solid'>
            {tabs.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map(({ value, content }) => (
            <TabsContent key={value} value={value}>
              {content}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </FormDialog>
  )
}

interface WordFormProps {
  word?: AdminVocabulary
  questionId?: string
  onClose: () => void
}

function WordForm({ word, questionId, onClose }: WordFormProps) {
  const createMutation = useCreateWordMutation()
  const updateMutation = useUpdateWordMutation()

  const form = useForm<WordFormValues>({
    resolver: zodResolver(wordSchema),
    defaultValues: {
      text: word?.text ?? '',
      type: word?.type,
      cefr: word?.cefr,
      meaningVi: word?.meaning ?? '',
      example: word?.example ?? '',
      ipaUs: word?.ipaUs ?? '',
      ipaUk: word?.ipaUk ?? '',
    },
  })
  const { dirtyFields, isDirty, isSubmitting } = form.formState

  const save = async (values: WordFormValues) => {
    if (word) {
      const body = Object.fromEntries(
        Object.entries(values).filter(
          ([key]) => dirtyFields[key as keyof WordFormValues],
        ),
      ) as UpdateWordPayload
      await updateMutation.mutateAsync({ id: word.id, body })
      toast.success('Đã lưu từ')
    } else {
      const { ipaUs, ipaUk, ...rest } = values
      await createMutation.mutateAsync({
        ...rest,
        ...(ipaUs && { ipaUs }),
        ...(ipaUk && { ipaUk }),
        ...(questionId && { questionIds: [questionId] }),
      })
      toast.success(`Đã thêm “${values.text}”`)
    }
    onClose()
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      describeError={(error) =>
        describeFailure(error, 'Chưa lưu được từ. Bạn thử lại nhé.', {
          ...TOO_MANY_WORDS,
          [ErrorCodes.DUPLICATE_ENTRY]: 'Kho đã có từ này với loại từ đó rồi.',
        })
      }
    >
      <FormInput
        control={form.control}
        name='text'
        label='Từ hoặc cụm từ'
        maxLength={VOCABULARY_LIMITS.TEXT_MAX}
      />
      <div className='grid gap-4 sm:grid-cols-2'>
        <FormSelect
          control={form.control}
          name='type'
          label='Loại từ'
          placeholder='Chọn loại từ'
          options={VOCABULARY_TYPE_OPTIONS}
        />
        <FormSelect
          control={form.control}
          name='cefr'
          label='CEFR'
          placeholder='Chọn trình độ'
          options={VOCABULARY_CEFR_OPTIONS}
        />
        <FormInput
          control={form.control}
          name='ipaUs'
          label='Phiên âm Mỹ'
          placeholder='/ˈnɔɪzi/'
          maxLength={VOCABULARY_LIMITS.IPA_MAX}
        />
        <FormInput
          control={form.control}
          name='ipaUk'
          label='Phiên âm Anh'
          placeholder='/ˈnɔɪzi/'
          maxLength={VOCABULARY_LIMITS.IPA_MAX}
        />
      </div>
      <FormInput
        control={form.control}
        name='meaningVi'
        label='Nghĩa tiếng Việt'
        maxLength={VOCABULARY_LIMITS.MEANING_MAX}
      />
      <FormInput
        control={form.control}
        name='example'
        label='Câu ví dụ'
        maxLength={VOCABULARY_LIMITS.EXAMPLE_MAX}
      />
      <FormSubmit isLoading={isSubmitting} disabled={Boolean(word) && !isDirty}>
        {word ? 'Lưu thay đổi' : 'Thêm từ'}
      </FormSubmit>
    </Form>
  )
}

interface WordImportProps {
  questionId?: string
  onClose: () => void
}

function WordImport({ questionId, onClose }: WordImportProps) {
  const importMutation = useImportWordsMutation()

  return (
    <ImportJsonPanel
      onClose={onClose}
      sample={SAMPLE}
      maxBytes={IMPORT_MAX_BYTES}
      schema={importWordsSchema}
      summarize={(words) =>
        `${words.length} từ, tối đa ${VOCABULARY_LIMITS.IMPORT_MAX}`
      }
      submitLabel={(words) => (words ? `Nhập ${words.length} từ` : 'Nhập từ')}
      note={
        questionId
          ? 'Từ đã có trong kho thì dùng lại, không tạo trùng.'
          : 'Từ đã có trong kho thì bỏ qua.'
      }
      failureByCode={TOO_MANY_WORDS}
      onSubmit={async (words) => {
        const { created, linked, skipped } = (
          await importMutation.mutateAsync({ questionId, words })
        ).data
        return questionId
          ? `Đã tạo ${created} từ mới, gắn ${linked} từ vào câu này, bỏ qua ${skipped} từ đã gắn.`
          : `Đã tạo ${created} từ mới, bỏ qua ${skipped} từ đã có trong kho.`
      }}
    />
  )
}

interface WordPickerProps {
  questionId: string
  onClose: () => void
}

function WordPicker({ questionId, onClose }: WordPickerProps) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data, isLoading } = useVocabularyListQuery({
    search: useDebounce(search, 500) || undefined,
    page,
    limit: DEFAULT_PAGE_SIZE,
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
      toast.success(`Đã gắn ${linked} từ`)
      onClose()
    } catch (error) {
      toast.error(
        describeFailure(
          error,
          'Chưa gắn được từ. Bạn thử lại nhé.',
          TOO_MANY_WORDS,
        ),
      )
    }
  }

  return (
    <BankPickerPanel
      searchPlaceholder='Tìm trong kho từ'
      options={words.map((word) => ({
        id: word.id,
        label: word.text,
        meta: [word.meaning, word.cefr].filter(Boolean).join(', '),
      }))}
      existingIds={
        new Set(
          words
            .filter((word) => word.questionIds.includes(questionId))
            .map((word) => word.id),
        )
      }
      existingLabel='Đã gắn vào câu này'
      isLoading={isLoading}
      isSubmitting={linkMutation.isPending}
      searchValue={search}
      onSearchChange={(value) => {
        setSearch(value)
        setPage(1)
      }}
      meta={data?.meta}
      onPageChange={setPage}
      submitLabel={(count) => (count > 0 ? `Gắn ${count} từ` : 'Gắn từ')}
      onConfirm={linkWords}
    />
  )
}
