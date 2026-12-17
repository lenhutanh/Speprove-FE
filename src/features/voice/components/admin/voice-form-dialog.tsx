'use client'

import { Form, FormInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import type {
  AdminVoiceType,
  EngineVoiceType,
  UpdateVoicePayload,
} from '@/features/voice/voice.type'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { EngineVoiceCombobox } from './engine-voice-combobox'

interface VoiceFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  voice?: AdminVoiceType | null
}

const CREATE_VALUES: CreateVoiceFormValues = {
  voiceCode: '',
  name: '',
  speed: VOICE_DEFAULTS.SPEED,
  pitch: VOICE_DEFAULTS.PITCH,
}

export function VoiceFormDialog({
  open,
  onOpenChange,
  voice,
}: VoiceFormDialogProps) {
  const t = useTranslations('voice')
  const getAccentLabel = useAccentLabel()
  const isEdit = Boolean(voice)

  const createMutation = useCreateVoiceMutation()
  const updateMutation = useUpdateVoiceMutation()
  const engineQuery = useEngineVoicesQuery(open && !isEdit)

  const form = useForm<CreateVoiceFormValues>({
    resolver: zodResolver(createVoiceSchema),
    values: voice
      ? {
          voiceCode: voice.voiceCode,
          name: voice.name,
          speed: voice.speed,
          pitch: voice.pitch,
        }
      : CREATE_VALUES,
  })

  const { isDirty, dirtyFields } = form.formState
  const isSubmitting = createMutation.isPending || updateMutation.isPending
  const soundChanged = Boolean(dirtyFields.speed || dirtyFields.pitch)

  const availableVoices = (engineQuery.data?.data ?? []).filter(
    (item) => !item.inCatalog,
  )

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    if (!nextOpen) form.reset()
    onOpenChange(nextOpen)
  }

  const handleSelectEngineVoice = (engineVoice: EngineVoiceType) => {
    const options = { shouldValidate: true, shouldDirty: true }
    form.setValue('voiceCode', engineVoice.voiceCode, options)
    form.setValue('name', engineVoice.name, options)
  }

  const getChangedFields = (values: CreateVoiceFormValues) => {
    const body: UpdateVoicePayload = {}
    if (dirtyFields.name) body.name = values.name
    if (dirtyFields.speed) body.speed = values.speed
    if (dirtyFields.pitch) body.pitch = values.pitch
    return body
  }

  const onSubmit = async (values: CreateVoiceFormValues) => {
    if (voice) {
      const res = await updateMutation.mutateAsync({
        id: voice.id,
        body: getChangedFields(values),
      })
      toast.success(res.message || 'Cập nhật giọng đọc thành công')
    } else {
      await createMutation.mutateAsync({
        voiceCode: values.voiceCode,
        name: values.name,
        speed: values.speed,
        pitch: values.pitch,
      })
      toast.success(
        `Đã thêm giọng "${values.name}". Giọng đang là bản nháp, hãy kích hoạt để học viên chọn được.`,
      )
    }
    onOpenChange(false)
    form.reset()
  }

  const canSubmit = isEdit ? isDirty : !engineQuery.isError

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Chỉnh sửa giọng đọc' : 'Thêm giọng đọc'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Cập nhật tên, tốc độ và cao độ của giọng đọc.'
              : 'Chọn một giọng từ engine. Giọng mới là bản nháp, kích hoạt để học viên chọn được.'}
          </DialogDescription>
        </DialogHeader>

        <Form form={form} onSubmit={onSubmit} className='min-w-0 space-y-4'>
          {voice ? (
            <dl className='bg-muted/40 grid grid-cols-3 gap-3 rounded-lg p-3 text-sm'>
              <div className='min-w-0'>
                <dt className='text-muted-foreground text-xs'>Mã giọng</dt>
                <dd className='truncate font-medium'>{voice.voiceCode}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground text-xs'>Giới tính</dt>
                <dd className='font-medium'>{t(`gender.${voice.gender}`)}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground text-xs'>Giọng vùng</dt>
                <dd className='font-medium'>{getAccentLabel(voice.locale)}</dd>
              </div>
            </dl>
          ) : (
            <EngineVoiceCombobox
              control={form.control}
              name='voiceCode'
              voices={availableVoices}
              isLoading={engineQuery.isLoading}
              isError={engineQuery.isError}
              onSelect={handleSelectEngineVoice}
            />
          )}

          <FormInput
            control={form.control}
            name='name'
            label='Tên giọng'
            placeholder='VD: Aria'
            maxLength={VOICE_LIMITS.NAME_MAX}
            required
          />

          <div className='grid grid-cols-2 gap-3'>
            <FormInput
              control={form.control}
              name='speed'
              label='Tốc độ'
              type='number'
              step={0.05}
              min={VOICE_LIMITS.SPEED_MIN}
              max={VOICE_LIMITS.SPEED_MAX}
              description={`Từ ${VOICE_LIMITS.SPEED_MIN} đến ${VOICE_LIMITS.SPEED_MAX}`}
              required
            />
            <FormInput
              control={form.control}
              name='pitch'
              label='Cao độ'
              type='number'
              step={1}
              min={VOICE_LIMITS.PITCH_MIN}
              max={VOICE_LIMITS.PITCH_MAX}
              description={`Từ ${VOICE_LIMITS.PITCH_MIN} đến ${VOICE_LIMITS.PITCH_MAX}`}
              required
            />
          </div>

          {isEdit && soundChanged && (
            <p className='text-muted-foreground text-xs'>
              Giọng đọc mẫu sẽ được tạo lại, có thể mất vài giây.
            </p>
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
            <Button type='submit' disabled={isSubmitting || !canSubmit}>
              {isSubmitting && <Loader2 className='size-4 animate-spin' />}
              {isEdit ? 'Lưu thay đổi' : 'Thêm giọng'}
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
