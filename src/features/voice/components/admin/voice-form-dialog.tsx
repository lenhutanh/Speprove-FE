'use client'

import { Form, FormInput } from '@/components/form'
import {
  FormDialog,
  FormNote,
  FormSubmit,
} from '@/components/shared/form-dialog'
import { ErrorCodes } from '@/constants'
import { useAccentLabel } from '@/features/voice/hooks/use-accent-label'
import { VOICE_DEFAULTS, VOICE_LIMITS } from '@/features/voice/voice.constants'
import {
  useCreateVoiceMutation,
  useEngineVoicesQuery,
  useUpdateVoiceMutation,
} from '@/features/voice/voice.query'
import {
  createVoiceSchema,
  type CreateVoiceFormValues,
} from '@/features/voice/voice.schema'
import type { AdminVoiceType } from '@/features/voice/voice.type'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { EngineVoiceCombobox } from './engine-voice-combobox'

interface VoiceFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  voice?: AdminVoiceType | null
}

const NEW_VOICE_NOTE =
  'Giọng mới là bản nháp. Bản nghe thử được tạo sau khi lưu, mất vài giây.'
const NEW_SAMPLE_NOTE = 'Bản nghe thử sẽ được tạo lại, mất vài giây.'

export function VoiceFormDialog({
  open,
  onOpenChange,
  voice,
}: VoiceFormDialogProps) {
  const t = useTranslations('voice')
  const getAccentLabel = useAccentLabel()

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={voice ? 'Sửa giọng đọc' : 'Thêm giọng đọc'}
      description={
        voice &&
        `${voice.voiceCode}, ${t(`gender.${voice.gender}`).toLowerCase()}, ${getAccentLabel(voice.locale)}.`
      }
    >
      <VoiceForm voice={voice} onClose={() => onOpenChange(false)} />
    </FormDialog>
  )
}

interface VoiceFormProps {
  voice?: AdminVoiceType | null
  onClose: () => void
}

function VoiceForm({ voice, onClose }: VoiceFormProps) {
  const createMutation = useCreateVoiceMutation()
  const updateMutation = useUpdateVoiceMutation()
  const engineQuery = useEngineVoicesQuery(!voice)

  const form = useForm<CreateVoiceFormValues>({
    resolver: zodResolver(createVoiceSchema),
    defaultValues: {
      voiceCode: voice?.voiceCode ?? '',
      name: voice?.name ?? '',
      speed: voice?.speed ?? VOICE_DEFAULTS.SPEED,
      pitch: voice?.pitch ?? VOICE_DEFAULTS.PITCH,
    },
  })
  const { isDirty, isSubmitting, dirtyFields } = form.formState
  const soundChanged = Boolean(dirtyFields.speed || dirtyFields.pitch)

  const save = async (values: CreateVoiceFormValues) => {
    if (voice) {
      await updateMutation.mutateAsync({
        id: voice.id,
        body: {
          ...(dirtyFields.name && { name: values.name }),
          ...(dirtyFields.speed && { speed: values.speed }),
          ...(dirtyFields.pitch && { pitch: values.pitch }),
        },
      })
      toast.success('Đã lưu giọng đọc')
    } else {
      await createMutation.mutateAsync(values)
      toast.success(`Đã thêm giọng ${values.name}, đang là bản nháp`)
    }
    onClose()
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      describeError={(error) =>
        describeFailure(error, 'Chưa lưu được giọng đọc. Bạn thử lại nhé.', {
          [ErrorCodes.DUPLICATE_ENTRY]: 'Tên này đã có giọng khác dùng.',
        })
      }
    >
      {!voice && (
        <EngineVoiceCombobox
          control={form.control}
          name='voiceCode'
          voices={(engineQuery.data?.data ?? []).filter(
            (item) => !item.inCatalog,
          )}
          isLoading={engineQuery.isLoading}
          isError={engineQuery.isError}
          onSelect={(engineVoice) => {
            const options = { shouldValidate: true, shouldDirty: true }
            form.setValue('voiceCode', engineVoice.voiceCode, options)
            form.setValue('name', engineVoice.name, options)
          }}
        />
      )}
      <FormInput
        control={form.control}
        name='name'
        label='Tên hiện cho người học'
        placeholder='Ví dụ: Jenny'
        maxLength={VOICE_LIMITS.NAME_MAX}
      />
      <div className='grid grid-cols-2 gap-3'>
        <FormInput
          control={form.control}
          name='speed'
          label={`Tốc độ, từ ${VOICE_LIMITS.SPEED_MIN} đến ${VOICE_LIMITS.SPEED_MAX}`}
          type='number'
          step={0.05}
          min={VOICE_LIMITS.SPEED_MIN}
          max={VOICE_LIMITS.SPEED_MAX}
        />
        <FormInput
          control={form.control}
          name='pitch'
          label={`Cao độ, từ ${VOICE_LIMITS.PITCH_MIN} đến ${VOICE_LIMITS.PITCH_MAX}`}
          type='number'
          step={1}
          min={VOICE_LIMITS.PITCH_MIN}
          max={VOICE_LIMITS.PITCH_MAX}
        />
      </div>
      {(!voice || soundChanged) && (
        <FormNote>{voice ? NEW_SAMPLE_NOTE : NEW_VOICE_NOTE}</FormNote>
      )}
      <FormSubmit
        isLoading={isSubmitting}
        disabled={voice ? !isDirty : engineQuery.isError}
      >
        {voice ? 'Lưu thay đổi' : 'Thêm giọng'}
      </FormSubmit>
    </Form>
  )
}
