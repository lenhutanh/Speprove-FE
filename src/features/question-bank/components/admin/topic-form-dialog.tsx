'use client'

import { Form, FormInput, FormSelect } from '@/components/form'
import {
  FormDialog,
  FormNote,
  FormSubmit,
} from '@/components/shared/form-dialog'
import { ImportJsonPanel } from '@/components/shared/import-json-panel'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CONTENT_DIFFICULTY, ErrorCodes } from '@/constants'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useThemeOptions } from '../../hooks/use-theme-options'
import {
  ADD_MODE,
  CONTENT_DIFFICULTY_OPTIONS,
  DRAFT_NOTE,
  IMPORT_FILE_MAX_BYTES,
  NO_THEME,
  TOPIC_LIMITS,
} from '../../question-bank.constants'
import {
  useCreateTopicMutation,
  useImportTopicsMutation,
  useUpdateTopicMutation,
} from '../../question-bank.query'
import {
  importTopicsSchema,
  topicSchema,
  type TopicFormValues,
} from '../../question-bank.schema'
import type { TopicType } from '../../question-bank.type'
import { toThemeId } from '../../question-bank.util'

const SAMPLE = JSON.stringify(['Hometown', 'Music', 'Travel'], null, 2)

interface TopicFormProps {
  topic?: TopicType | null
  onClose: () => void
}

interface TopicFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  topic?: TopicType | null
}

export function TopicFormDialog({
  open,
  onOpenChange,
  topic,
}: TopicFormDialogProps) {
  const close = () => onOpenChange(false)

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={topic ? 'Sửa chủ đề' : 'Thêm chủ đề'}
    >
      {topic ? (
        <TopicForm topic={topic} onClose={close} />
      ) : (
        <Tabs defaultValue={ADD_MODE.SINGLE} className='min-w-0 gap-4'>
          <TabsList variant='solid'>
            <TabsTrigger value={ADD_MODE.SINGLE}>Một chủ đề</TabsTrigger>
            <TabsTrigger value={ADD_MODE.JSON}>Nhập từ JSON</TabsTrigger>
          </TabsList>
          <TabsContent value={ADD_MODE.SINGLE}>
            <TopicForm onClose={close} />
          </TabsContent>
          <TabsContent value={ADD_MODE.JSON}>
            <TopicImport onClose={close} />
          </TabsContent>
        </Tabs>
      )}
    </FormDialog>
  )
}

function TopicForm({ topic, onClose }: TopicFormProps) {
  const createMutation = useCreateTopicMutation()
  const updateMutation = useUpdateTopicMutation()
  const { canChoose, formOptions } = useThemeOptions(topic?.theme)

  const form = useForm<TopicFormValues>({
    resolver: zodResolver(topicSchema),
    defaultValues: {
      name: topic?.name ?? '',
      difficulty: topic?.difficulty ?? CONTENT_DIFFICULTY.MEDIUM,
      themeId: topic?.theme?.id ?? NO_THEME,
    },
  })
  const { dirtyFields, isDirty, isSubmitting } = form.formState

  const save = async ({ themeId, ...values }: TopicFormValues) => {
    const body = {
      ...values,
      ...(dirtyFields.themeId && { themeId: toThemeId(themeId) }),
    }
    if (topic) {
      await updateMutation.mutateAsync({ id: topic.id, body })
      toast.success('Đã lưu chủ đề')
    } else {
      await createMutation.mutateAsync(body)
      toast.success(`Đã thêm ${values.name}, đang là bản nháp`)
    }
    onClose()
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      describeError={(error) =>
        describeFailure(error, 'Chưa lưu được chủ đề. Bạn thử lại nhé.', {
          [ErrorCodes.DUPLICATE_ENTRY]: 'Đã có chủ đề tên này rồi.',
        })
      }
    >
      <FormInput
        control={form.control}
        name='name'
        label='Tên chủ đề'
        placeholder='Ví dụ: Cooking'
        maxLength={TOPIC_LIMITS.NAME_MAX}
      />
      <FormSelect
        control={form.control}
        name='difficulty'
        label='Độ khó'
        options={CONTENT_DIFFICULTY_OPTIONS}
      />
      {canChoose && (
        <FormSelect
          control={form.control}
          name='themeId'
          label='Chủ đề lớn'
          options={formOptions}
        />
      )}
      {!topic && <FormNote>{DRAFT_NOTE}</FormNote>}
      <FormSubmit
        isLoading={isSubmitting}
        disabled={Boolean(topic) && !isDirty}
      >
        {topic ? 'Lưu thay đổi' : 'Thêm chủ đề'}
      </FormSubmit>
    </Form>
  )
}

function TopicImport({ onClose }: { onClose: () => void }) {
  const importMutation = useImportTopicsMutation()
  const { canChoose, formOptions, codeOf } = useThemeOptions()
  const form = useForm<Pick<TopicFormValues, 'difficulty' | 'themeId'>>({
    defaultValues: {
      difficulty: CONTENT_DIFFICULTY.MEDIUM,
      themeId: NO_THEME,
    },
  })

  const importNames = async (names: string[]) => {
    const theme = codeOf(form.getValues('themeId'))
    const { created, reused } = (
      await importMutation.mutateAsync({
        names,
        difficulty: form.getValues('difficulty'),
        ...(theme && { theme }),
      })
    ).data
    return `Đã tạo ${created} chủ đề nháp, giữ nguyên ${reused} chủ đề đã có.`
  }

  return (
    <div className='space-y-4'>
      <Form form={form} onSubmit={() => undefined} size='touch'>
        <FormSelect
          control={form.control}
          name='difficulty'
          label='Độ khó của chủ đề mới'
          options={CONTENT_DIFFICULTY_OPTIONS}
        />
        {canChoose && (
          <FormSelect
            control={form.control}
            name='themeId'
            label='Chủ đề lớn của chủ đề mới'
            options={formOptions}
          />
        )}
      </Form>
      <ImportJsonPanel
        onClose={onClose}
        sample={SAMPLE}
        maxBytes={IMPORT_FILE_MAX_BYTES}
        schema={importTopicsSchema}
        summarize={(names) =>
          `${names.length} chủ đề, tối đa ${TOPIC_LIMITS.IMPORT_MAX}`
        }
        submitLabel={(names) =>
          names ? `Nhập ${names.length} chủ đề` : 'Nhập chủ đề'
        }
        note='Chủ đề đã có thì giữ nguyên, không tạo trùng.'
        onSubmit={importNames}
      />
    </div>
  )
}
