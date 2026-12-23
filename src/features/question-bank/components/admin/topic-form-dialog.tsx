'use client'

import { Form, FormInput, FormSelect } from '@/components/form'
import { ImportJsonPanel } from '@/components/shared/import-json-panel'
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
import { CONTENT_DIFFICULTY } from '@/constants'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  ADD_MODE,
  CONTENT_DIFFICULTY_OPTIONS,
  IMPORT_FILE_MAX_BYTES,
  TOPIC_LIMITS,
  type AddMode,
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

const SAMPLE = JSON.stringify(['Hometown', 'Music', 'Travel'], null, 2)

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
  const isEdit = Boolean(topic)
  const createMutation = useCreateTopicMutation()
  const updateMutation = useUpdateTopicMutation()
  const importMutation = useImportTopicsMutation()
  const isSubmitting = createMutation.isPending || updateMutation.isPending
  const [mode, setMode] = useState<AddMode>(ADD_MODE.SINGLE)

  const form = useForm<TopicFormValues>({
    resolver: zodResolver(topicSchema),
    values: {
      name: topic?.name ?? '',
      difficulty: topic?.difficulty ?? CONTENT_DIFFICULTY.MEDIUM,
    },
  })
  const { isDirty } = form.formState

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    if (!nextOpen) {
      form.reset()
      setMode(ADD_MODE.SINGLE)
    }
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: TopicFormValues) => {
    if (topic) {
      if (isDirty) {
        const res = await updateMutation.mutateAsync({
          id: topic.id,
          body: values,
        })
        toast.success(res.message || 'Cập nhật chủ đề thành công')
      }
    } else {
      const res = await createMutation.mutateAsync(values)
      toast.success(res.message || 'Đã thêm chủ đề dưới dạng bản nháp')
    }
    handleOpenChange(false)
  }

  const importNames = async (names: string[]) => {
    const { created, reused } = (
      await importMutation.mutateAsync({
        names,
        difficulty: form.getValues('difficulty'),
      })
    ).data
    return `Đã tạo ${created} chủ đề nháp mới, dùng lại ${reused} chủ đề đã có (giữ nguyên trạng thái và độ khó). Kích hoạt các chủ đề nháp để dùng.`
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Chỉnh sửa chủ đề' : 'Thêm chủ đề'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Đổi tên hoặc độ khó của chủ đề. Các câu hỏi Part 1 của chủ đề được giữ nguyên.'
              : 'Chủ đề mới là bản nháp. Kích hoạt chủ đề trong danh sách để dùng.'}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={mode} onValueChange={(value) => setMode(value as AddMode)}>
          {!isEdit && (
            <TabsList>
              <TabsTrigger value={ADD_MODE.SINGLE}>Thêm một chủ đề</TabsTrigger>
              <TabsTrigger value={ADD_MODE.JSON}>Nhập từ JSON</TabsTrigger>
            </TabsList>
          )}

          <TabsContent value={ADD_MODE.SINGLE} className='pt-2'>
            <Form form={form} onSubmit={onSubmit} className='min-w-0 space-y-4'>
              <FormInput
                control={form.control}
                name='name'
                label='Tên chủ đề'
                placeholder='VD: Hometown'
                maxLength={TOPIC_LIMITS.NAME_MAX}
                required
              />
              <FormSelect
                control={form.control}
                name='difficulty'
                label='Độ khó'
                options={CONTENT_DIFFICULTY_OPTIONS}
                required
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
                  {isEdit ? 'Lưu thay đổi' : 'Thêm chủ đề'}
                </Button>
              </DialogFooter>
            </Form>
          </TabsContent>

          {!isEdit && (
            <TabsContent value={ADD_MODE.JSON} className='space-y-4 pt-2'>
              <FormSelect
                control={form.control}
                name='difficulty'
                label='Độ khó của các chủ đề mới'
                options={CONTENT_DIFFICULTY_OPTIONS}
                required
              />
              <ImportJsonPanel
                onClose={() => handleOpenChange(false)}
                sample={SAMPLE}
                placeholder='["Hometown", "Music"]'
                submitLabel='Nhập chủ đề'
                maxBytes={IMPORT_FILE_MAX_BYTES}
                schema={importTopicsSchema}
                summarize={(items) => (
                  <Badge variant='secondary'>
                    {items.length} chủ đề (tối đa {TOPIC_LIMITS.IMPORT_MAX})
                  </Badge>
                )}
                onSubmit={importNames}
              />
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
