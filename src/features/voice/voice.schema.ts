import { OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE } from '@/constants'
import { z } from 'zod'
import { VOICE_LIMITS } from './voice.constants'

export const selectVoiceSchema = z.object({
  selectedVoiceId: z.string().regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE),
})

const hasAtMostDecimals = (value: number, digits: number) => {
  const factor = 10 ** digits
  return Math.abs(value * factor - Math.round(value * factor)) < 1e-9
}

const nameSchema = z
  .string({ message: 'Vui lòng nhập tên giọng' })
  .trim()
  .min(VOICE_LIMITS.NAME_MIN, 'Tên giọng không được để trống')
  .max(VOICE_LIMITS.NAME_MAX, `Tên giọng tối đa ${VOICE_LIMITS.NAME_MAX} ký tự`)

const speedSchema = z
  .number({ message: 'Vui lòng nhập tốc độ' })
  .min(VOICE_LIMITS.SPEED_MIN, `Tốc độ tối thiểu là ${VOICE_LIMITS.SPEED_MIN}`)
  .max(VOICE_LIMITS.SPEED_MAX, `Tốc độ tối đa là ${VOICE_LIMITS.SPEED_MAX}`)
  .refine(
    (value) => hasAtMostDecimals(value, VOICE_LIMITS.SPEED_DECIMALS),
    `Tốc độ tối đa ${VOICE_LIMITS.SPEED_DECIMALS} chữ số thập phân`,
  )

const pitchSchema = z
  .number({ message: 'Vui lòng nhập cao độ' })
  .int('Cao độ phải là số nguyên')
  .min(VOICE_LIMITS.PITCH_MIN, `Cao độ tối thiểu là ${VOICE_LIMITS.PITCH_MIN}`)
  .max(VOICE_LIMITS.PITCH_MAX, `Cao độ tối đa là ${VOICE_LIMITS.PITCH_MAX}`)

export const updateVoiceSchema = z.object({
  name: nameSchema,
  speed: speedSchema,
  pitch: pitchSchema,
})

export const createVoiceSchema = updateVoiceSchema.extend({
  voiceCode: z.string().min(1, 'Vui lòng chọn giọng'),
})

export type CreateVoiceFormValues = z.infer<typeof createVoiceSchema>
