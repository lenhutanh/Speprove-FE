'use client'

import { Form, FormInput, FormSelect, FormTextarea } from '@/components/form'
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
import { PERMISSION } from '@/constants/permission'
import { usePermission } from '@/hooks'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  VOCABULARY_CEFR,
  VOCABULARY_LIMITS,
  VOCABULARY_TYPE,
  VOCABULARY_TYPE_LABEL,
} from '../../vocabulary.constants'
import {
  useCreateWordMutation,
  useUpdateWordMutation,
} from '../../vocabulary.query'
import { wordSchema, type WordFormValues } from '../../vocabulary.schema'
import type { AdminVocabulary, UpdateWordPayload } from '../../vocabulary.type'
import { VocabularyImportPanel } from './vocabulary-import-panel'
import { VocabularyPickerPanel } from './vocabulary-picker-panel'

const ADD_MODE = { SINGLE: 'single', PICK: 'pick', JSON: 'json' } as const

interface VocabularyFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  word?: AdminVocabulary | null
  questionId?: string
}

const toFormValues = (word?: AdminVocabulary | null) =>
  ({
    text: word?.text ?? '',
    type: word?.type ?? '',
    cefr: word?.cefr ?? '',
    meaningVi: word?.meaning ?? '',
    example: word?.example ?? '',
    ipaUs: word?.ipaUs ?? '',
    ipaUk: word?.ipaUk ?? '',
  }) as WordFormValues

export function VocabularyFormDialog({
  open,
  onOpenChange,
  word,
  questionId,
}: VocabularyFormDialogProps) {
  const isEdit = Boolean(word)
  const createMutation = useCreateWordMutation()
  const updateMutation = useUpdateWordMutation()
  const isSubmitting = createMutation.isPending || updateMutation.isPending
  const { can } = usePermission()
  const canCreate = can(PERMISSION.VOCABULARY.CREATE)
  const modes = [
    canCreate && { value: ADD_MODE.SINGLE, label: 'Thêm một từ' },
    questionId &&
      can(PERMISSION.VOCABULARY.UPDATE) && {
        value: ADD_MODE.PICK,
        label: 'Chọn từ có sẵn',
      },
    canCreate && { value: ADD_MODE.JSON, label: 'Nhập từ JSON' },
  ].filter((item) => !!item)
  const [selectedMode, setSelectedMode] = useState<string>()
  const mode = isEdit
    ? ADD_MODE.SINGLE
    : (selectedMode ?? modes[0]?.value ?? ADD_MODE.SINGLE)

  const form = useForm<WordFormValues>({
    resolver: zodResolver(wordSchema),
    values: toFormValues(word),
  })
  const { isDirty, dirtyFields } = form.formState

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    if (!nextOpen) {
      form.reset()
      setSelectedMode(undefined)
    }
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: WordFormValues) => {
    if (word) {
      const body = Object.fromEntries(
        Object.entries(values).filter(
          ([key]) => dirtyFields[key as keyof WordFormValues],
        ),
      ) as UpdateWordPayload
      await updateMutation.mutateAsync({ id: word.id, body })
      toast.success('Cập nhật từ vựng thành công')
    } else {
      const { ipaUs, ipaUk, ...rest } = values
      await createMutation.mutateAsync({
        ...rest,
        ...(ipaUs && { ipaUs }),
        ...(ipaUk && { ipaUk }),
        ...(questionId && { questionIds: [questionId] }),
      })
      toast.success('Đã thêm từ vựng')
    }
    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Chỉnh sửa từ vựng' : 'Thêm từ vựng'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Thay đổi áp dụng cho mọi câu hỏi đang dùng từ này.'
              : questionId
                ? 'Tạo từ mới, chọn từ trong kho hoặc nhập nhiều từ. Từ được gắn vào câu hỏi này.'
                : 'Thêm một từ hoặc nhập nhiều từ vào kho.'}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={mode} onValueChange={setSelectedMode} className='min-w-0'>
          {!isEdit && (
            <TabsList>
              {modes.map((item) => (
                <TabsTrigger key={item.value} value={item.value}>
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          )}

          <TabsContent value={ADD_MODE.SINGLE} className='pt-2'>
            <Form form={form} onSubmit={onSubmit} className='min-w-0 space-y-4'>
              <FormInput
                control={form.control}
                name='text'
                label='Từ hoặc cụm từ'
                placeholder='VD: bustling'
                maxLength={VOCABULARY_LIMITS.TEXT_MAX}
                required
              />
              <div className='grid gap-4 sm:grid-cols-2'>
                <FormSelect
                  control={form.control}
                  name='type'
                  label='Loại từ'
                  placeholder='Chọn loại từ'
                  options={Object.values(VOCABULARY_TYPE).map((value) => ({
                    value,
                    label: VOCABULARY_TYPE_LABEL[value],
                  }))}
                  required
                />
                <FormSelect
                  control={form.control}
                  name='cefr'
                  label='Cấp độ CEFR'
                  placeholder='Chọn cấp độ'
                  options={Object.values(VOCABULARY_CEFR).map((value) => ({
                    value,
                    label: value,
                  }))}
                  required
                />
              </div>
              <div className='grid gap-4 sm:grid-cols-2'>
                <FormInput
                  control={form.control}
                  name='ipaUs'
                  label='Phiên âm US'
                  placeholder='VD: /ˈskedʒ.uːl/'
                  maxLength={VOCABULARY_LIMITS.IPA_MAX}
                />
                <FormInput
                  control={form.control}
                  name='ipaUk'
                  label='Phiên âm UK'
                  placeholder='VD: /ˈʃedʒ.uːl/'
                  maxLength={VOCABULARY_LIMITS.IPA_MAX}
                />
              </div>
              <FormTextarea
                control={form.control}
                name='meaningVi'
                label='Nghĩa tiếng Việt'
                maxLength={VOCABULARY_LIMITS.MEANING_MAX}
              />
              <FormTextarea
                control={form.control}
                name='example'
                label='Câu ví dụ'
                maxLength={VOCABULARY_LIMITS.EXAMPLE_MAX}
              />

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
                  {isEdit ? 'Lưu thay đổi' : 'Thêm từ'}
                </Button>
              </DialogFooter>
            </Form>
          </TabsContent>

          {!isEdit && questionId && (
            <TabsContent value={ADD_MODE.PICK} className='pt-2'>
              <VocabularyPickerPanel
                questionId={questionId}
                onClose={() => handleOpenChange(false)}
              />
            </TabsContent>
          )}

          {!isEdit && (
            <TabsContent value={ADD_MODE.JSON} className='pt-2'>
              <VocabularyImportPanel
                questionId={questionId}
                onClose={() => handleOpenChange(false)}
              />
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
