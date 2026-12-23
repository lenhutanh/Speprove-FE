'use client'

import {
  Form,
  FormImageField,
  FormInput,
  FormSelect,
  FormTextarea,
} from '@/components/form'
import { ImportJsonPanel } from '@/components/shared/import-json-panel'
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
import { FILE_PURPOSE } from '@/constants'
import {
  ADD_MODE,
  IMPORT_FILE_MAX_BYTES,
  type AddMode,
} from '@/features/question-bank/question-bank.constants'
import { useUploadFileMutation } from '@/queries/file.query'
import type { ForecastType } from '@/types'
import { zodResolver } from '@hookform/resolvers/zod'
import { ImagePlus, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { toast } from 'sonner'
import {
  useCreateForecastMutation,
  useImportForecastMutation,
  useUpdateForecastMutation,
} from '../../forecast.queries'
import {
  createForecastSchema,
  importForecastSchema,
  updateForecastSchema,
  type CreateForecastFormValues,
  type UpdateForecastFormValues,
} from '../../forecast.schema'
import { ImportSummary } from './forecast-import-summary'

interface ForecastFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  forecast?: ForecastType | null
  onImported?: (forecastId: string) => void
}

const SAMPLE_JSON = JSON.stringify(
  {
    quarter: 1,
    year: new Date().getFullYear(),
    part1: [
      {
        topicName: 'Work and Study',
        difficulty: 'EASY',
        questions: ['Do you work or are you a student?'],
      },
    ],
    part23: [
      {
        cueCard: 'Describe a book you recently read',
        category: 'OBJECT',
        difficulty: 'MEDIUM',
        bullets: ['What the book was', 'Why you chose it'],
        part3Questions: ['Why do people enjoy reading fiction?'],
      },
    ],
  },
  null,
  2,
)

type FormValues = CreateForecastFormValues & Partial<UpdateForecastFormValues>

const QUARTER_OPTIONS = [
  { label: 'Quý 1 (Tháng 1 - 4)', value: 1 },
  { label: 'Quý 2 (Tháng 5 - 8)', value: 2 },
  { label: 'Quý 3 (Tháng 9 - 12)', value: 3 },
]

export function ForecastFormDialog({
  open,
  onOpenChange,
  forecast,
  onImported,
}: ForecastFormDialogProps) {
  const isEdit = Boolean(forecast)
  const [thumbnailCleared, setThumbnailCleared] = useState(false)
  const [mode, setMode] = useState<AddMode>(ADD_MODE.SINGLE)
  const importMutation = useImportForecastMutation()

  const createMutation = useCreateForecastMutation()
  const updateMutation = useUpdateForecastMutation()
  const uploadMutation = useUploadFileMutation()

  const currentYear = new Date().getFullYear()

  const form = useForm<FormValues>({
    resolver: zodResolver(
      isEdit ? updateForecastSchema : createForecastSchema,
    ) as Resolver<FormValues>,
    values: forecast
      ? {
          name: forecast.name,
          quarter: forecast.quarter,
          year: forecast.year,
          description: forecast.description ?? '',
          thumbnailId: undefined,
        }
      : {
          name: '',
          quarter: 1,
          year: currentYear,
          description: '',
          thumbnailId: undefined,
        },
  })

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setThumbnailCleared(false)
      setMode(ADD_MODE.SINGLE)
      form.reset()
    }
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: FormValues) => {
    if (isEdit && forecast) {
      const res = await updateMutation.mutateAsync({
        id: forecast.id,
        body: {
          name: values.name,
          quarter: values.quarter,
          year: values.year,
          description: values.description ?? '',
          ...(thumbnailCleared
            ? { thumbnailId: null }
            : values.thumbnailId
              ? { thumbnailId: values.thumbnailId }
              : {}),
        },
      })
      toast.success(res.message || 'Cập nhật Forecast thành công')
    } else {
      const res = await createMutation.mutateAsync({
        quarter: values.quarter,
        year: values.year,
        description: values.description || undefined,
        thumbnailId: values.thumbnailId || undefined,
      })
      toast.success(res.message || 'Tạo Forecast thành công')
    }
    handleOpenChange(false)
  }

  const isSubmitting =
    createMutation.isPending ||
    updateMutation.isPending ||
    uploadMutation.isPending

  const formBody = (
    <Form form={form} onSubmit={onSubmit} className='min-w-0 space-y-4'>
      <FormImageField
        control={form.control}
        name='thumbnailId'
        itemLabel='ảnh bìa'
        shape='rounded'
        align='center'
        imageClassName='h-48 w-36'
        currentImageUrl={forecast?.thumbnail}
        fallback={<ImagePlus className='text-muted-foreground size-8' />}
        uploadImage={async (file) => {
          const res = await uploadMutation.mutateAsync({
            file,
            purpose: FILE_PURPOSE.FORECAST_THUMBNAIL,
          })
          setThumbnailCleared(false)
          return {
            id: res.fileId,
            url: res.url ?? URL.createObjectURL(file),
          }
        }}
        onRemoved={() => {
          setThumbnailCleared(true)
          if (!isEdit) {
            form.setValue('thumbnailId', undefined)
          }
        }}
      />

      {isEdit && (
        <FormInput
          control={form.control}
          name='name'
          label='Tên Forecast'
          placeholder='VD: IELTS Speaking Forecast Q1 2026'
          required
        />
      )}

      <div className='grid grid-cols-2 gap-3'>
        <FormSelect
          control={form.control}
          name='quarter'
          label='Quý'
          placeholder='Chọn quý'
          options={QUARTER_OPTIONS}
          valueAsNumber
          required
        />

        <FormInput
          control={form.control}
          name='year'
          label='Năm'
          type='number'
          required
        />
      </div>

      <FormTextarea
        control={form.control}
        name='description'
        label='Mô tả (tuỳ chọn)'
        rows={3}
        className='[field-sizing:fixed] max-h-40 min-w-0 resize-y overflow-y-auto break-words'
        placeholder='Ghi chú ngắn về bộ đề Forecast...'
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
        <Button type='submit' disabled={isSubmitting}>
          {isSubmitting && <Loader2 className='size-4 animate-spin' />}
          {isEdit ? 'Lưu thay đổi' : 'Tạo Forecast'}
        </Button>
      </DialogFooter>
    </Form>
  )

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Chỉnh sửa Forecast' : 'Tạo Forecast mới'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Cập nhật thông tin và ảnh bìa cho bộ đề Forecast.'
              : 'Khởi tạo bản nháp Forecast mới theo quý và năm.'}
          </DialogDescription>
        </DialogHeader>

        {isEdit ? (
          formBody
        ) : (
          <Tabs
            value={mode}
            onValueChange={(value) => setMode(value as AddMode)}
          >
            <TabsList>
              <TabsTrigger value={ADD_MODE.SINGLE}>Tạo thủ công</TabsTrigger>
              <TabsTrigger value={ADD_MODE.JSON}>Nhập từ JSON</TabsTrigger>
            </TabsList>
            <TabsContent value={ADD_MODE.SINGLE} className='pt-2'>
              {formBody}
            </TabsContent>
            <TabsContent value={ADD_MODE.JSON} className='pt-2'>
              <ImportJsonPanel
                onClose={() => handleOpenChange(false)}
                sample={SAMPLE_JSON}
                placeholder='Dán JSON Forecast tại đây...'
                submitLabel='Import Forecast'
                maxBytes={IMPORT_FILE_MAX_BYTES}
                schema={importForecastSchema}
                summarize={(data) => <ImportSummary data={data} />}
                onSubmit={async (data) => {
                  const res = await importMutation.mutateAsync(data)
                  handleOpenChange(false)
                  if (res.data?.id) onImported?.(res.data.id)
                  return res.message || 'Import Forecast thành công'
                }}
              />
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  )
}
