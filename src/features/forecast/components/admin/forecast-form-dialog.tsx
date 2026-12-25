'use client'

import {
  Form,
  FormImageField,
  FormInput,
  FormSelect,
  FormTextarea,
} from '@/components/form'
import { FormDialog, FormSubmit } from '@/components/shared/form-dialog'
import { ImportJsonPanel } from '@/components/shared/import-json-panel'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ErrorCodes, FILE_PURPOSE } from '@/constants'
import {
  ADD_MODE,
  IMPORT_FILE_MAX_BYTES,
  WRONG_THEME_CODE,
} from '@/features/question-bank/question-bank.constants'
import { useUploadFileMutation } from '@/queries/file.query'
import type { ForecastType } from '@/types'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { ImagePlus } from 'lucide-react'
import { useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { toast } from 'sonner'
import { FORECAST_LIMITS } from '../../forecast.constants'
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
import { quarterMonths, quarterTitle } from '../../forecast.util'

const PERIOD_TAKEN = {
  [ErrorCodes.DUPLICATE_ENTRY]: 'Quý này đã có bộ đề rồi.',
}

const QUARTER_OPTIONS = [1, 2, 3].map((quarter) => ({
  value: quarter,
  label: `Quý ${quarter}, ${quarterMonths({ quarter, year: 0 }).toLowerCase()}`,
}))

const buildSample = (quarter: number, year: number) =>
  JSON.stringify(
    {
      quarter,
      year,
      part1: [
        {
          topicName: 'Cooking',
          difficulty: 'EASY',
          questions: ['Do you enjoy cooking?'],
        },
      ],
      part23: [
        {
          cueCard: 'Describe a quiet place you like to visit',
          category: 'PLACE',
          difficulty: 'MEDIUM',
          bullets: ['Where it is', 'What you do there'],
          part3Questions: ['Why do people look for quiet places?'],
        },
      ],
    },
    null,
    2,
  )

interface ForecastFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The forecast to edit; left out to create one */
  forecast?: ForecastType | null
  onCreated?: (forecastId: string) => void
}

export function ForecastFormDialog({
  open,
  onOpenChange,
  forecast,
  onCreated,
}: ForecastFormDialogProps) {
  const close = () => onOpenChange(false)
  const finish = (forecastId: string) => {
    close()
    onCreated?.(forecastId)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={forecast ? 'Sửa thông tin' : 'Tạo bộ đề'}
    >
      {forecast ? (
        <ForecastForm forecast={forecast} onSaved={close} />
      ) : (
        <Tabs defaultValue={ADD_MODE.SINGLE} className='min-w-0 gap-4'>
          <TabsList variant='solid'>
            <TabsTrigger value={ADD_MODE.SINGLE}>Tạo trống</TabsTrigger>
            <TabsTrigger value={ADD_MODE.JSON}>Nhập từ JSON</TabsTrigger>
          </TabsList>
          <TabsContent value={ADD_MODE.SINGLE}>
            <ForecastForm onSaved={finish} />
          </TabsContent>
          <TabsContent value={ADD_MODE.JSON}>
            <ForecastImport onImported={finish} />
          </TabsContent>
        </Tabs>
      )}
    </FormDialog>
  )
}

interface ForecastImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  forecast: ForecastType
}

/** Adds a JSON file to a forecast that is already there. */
export function ForecastImportDialog({
  open,
  onOpenChange,
  forecast,
}: ForecastImportDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Nhập thêm vào ${quarterTitle(forecast)}`}
    >
      <ForecastImport
        forecast={forecast}
        onImported={() => onOpenChange(false)}
      />
    </FormDialog>
  )
}

type FormValues = CreateForecastFormValues & Partial<UpdateForecastFormValues>

interface ForecastFormProps {
  forecast?: ForecastType
  onSaved: (forecastId: string) => void
}

function ForecastForm({ forecast, onSaved }: ForecastFormProps) {
  const createMutation = useCreateForecastMutation()
  const updateMutation = useUpdateForecastMutation()
  const uploadMutation = useUploadFileMutation()
  const [thumbnailCleared, setThumbnailCleared] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(
      forecast ? updateForecastSchema : createForecastSchema,
    ) as Resolver<FormValues>,
    defaultValues: {
      name: forecast?.name ?? '',
      quarter: forecast?.quarter ?? 1,
      year: forecast?.year ?? new Date().getFullYear(),
      description: forecast?.description ?? '',
      thumbnailId: undefined,
    },
  })
  const { isSubmitting } = form.formState

  const save = async ({ name, thumbnailId, ...values }: FormValues) => {
    if (forecast) {
      await updateMutation.mutateAsync({
        id: forecast.id,
        body: {
          ...values,
          name,
          ...(thumbnailCleared
            ? { thumbnailId: null }
            : thumbnailId && { thumbnailId }),
        },
      })
      toast.success('Đã lưu thông tin bộ đề')
      onSaved(forecast.id)
      return
    }

    const res = await createMutation.mutateAsync({
      quarter: values.quarter,
      year: values.year,
      ...(values.description && { description: values.description }),
      ...(thumbnailId && { thumbnailId }),
    })
    toast.success(`Đã tạo ${quarterTitle(values)}, đang là bản nháp`)
    onSaved(res.data.id)
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      describeError={(error) =>
        describeFailure(
          error,
          'Chưa lưu được bộ đề. Bạn thử lại nhé.',
          PERIOD_TAKEN,
        )
      }
    >
      {forecast && (
        <FormInput
          control={form.control}
          name='name'
          label='Tên bộ đề'
          maxLength={FORECAST_LIMITS.NAME_MAX}
        />
      )}
      <div className='grid gap-4 sm:grid-cols-[2fr_1fr]'>
        <FormSelect
          control={form.control}
          name='quarter'
          label='Quý'
          options={QUARTER_OPTIONS}
          valueAsNumber
        />
        <FormInput
          control={form.control}
          name='year'
          label='Năm'
          type='number'
        />
      </div>
      <FormTextarea
        control={form.control}
        name='description'
        label='Mô tả, không bắt buộc'
        maxLength={FORECAST_LIMITS.DESCRIPTION_MAX}
      />
      <FormImageField
        control={form.control}
        name='thumbnailId'
        label='Ảnh bìa, không bắt buộc'
        itemLabel='ảnh bìa'
        shape='rounded'
        imageClassName='h-36 w-28'
        currentImageUrl={forecast?.thumbnail}
        fallback={<ImagePlus className='text-muted-foreground size-7' />}
        uploadImage={async (file) => {
          const uploaded = await uploadMutation.mutateAsync({
            file,
            purpose: FILE_PURPOSE.FORECAST_THUMBNAIL,
          })
          setThumbnailCleared(false)
          return {
            id: uploaded.fileId,
            url: uploaded.url ?? URL.createObjectURL(file),
          }
        }}
        onRemoved={() => {
          setThumbnailCleared(true)
          form.setValue('thumbnailId', undefined)
        }}
      />
      <FormSubmit isLoading={isSubmitting}>
        {forecast ? 'Lưu thay đổi' : 'Tạo bản nháp'}
      </FormSubmit>
    </Form>
  )
}

interface ForecastImportProps {
  forecast?: ForecastType
  onImported: (forecastId: string) => void
}

function ForecastImport({ forecast, onImported }: ForecastImportProps) {
  const importMutation = useImportForecastMutation()

  const schema = forecast
    ? importForecastSchema.refine(
        ({ quarter, year }) =>
          quarter === forecast.quarter && year === forecast.year,
        {
          path: ['quarter'],
          message: `JSON này không phải của ${quarterTitle(forecast)}`,
        },
      )
    : importForecastSchema

  return (
    <ImportJsonPanel
      onClose={() => forecast && onImported(forecast.id)}
      sample={buildSample(
        forecast?.quarter ?? 1,
        forecast?.year ?? new Date().getFullYear(),
      )}
      maxBytes={IMPORT_FILE_MAX_BYTES}
      schema={schema}
      summarize={({ part1, part23 }) =>
        `${part1.length} chủ đề, ${part23.length} cue card`
      }
      submitLabel={() => (forecast ? 'Nhập thêm' : 'Tạo từ JSON')}
      note={
        forecast
          ? 'Chỉ thêm nội dung mới, không gỡ gì đang có trong bộ đề.'
          : 'Nội dung đã có trong kho thì dùng lại, không tạo trùng.'
      }
      failureByCode={{
        [ErrorCodes.VALIDATION_ERROR]: WRONG_THEME_CODE,
        [ErrorCodes.BUSINESS_RULE_VIOLATION]:
          'Chưa nhập được: có chủ đề hoặc câu hỏi còn là bản nháp trong kho, hoặc bộ đề vượt quá số câu cho phép.',
      }}
      onSubmit={async (data) => {
        const res = await importMutation.mutateAsync(data)
        const done = `Đã nhập ${data.part1.length} chủ đề và ${data.part23.length} cue card`
        toast.success(done)
        onImported(res.data.id)
        return done
      }}
    />
  )
}
