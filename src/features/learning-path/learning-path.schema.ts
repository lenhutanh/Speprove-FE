import {
  BAND_STEP,
  PACE,
  SPEAKING_BAND,
  STUDY_DAYS_MIN,
  TARGET_BAND,
} from '@/features/learning-path/learning-path.constants'
import { z } from 'zod'

export const saveGoalSchema = z.object({
  targetBand: z
    .number()
    .min(TARGET_BAND.MIN)
    .max(TARGET_BAND.MAX)
    .multipleOf(BAND_STEP),
  examDate: z.iso.date('Ngày thi không hợp lệ').nullable(),
  studyDays: z.array(z.number().int()).min(STUDY_DAYS_MIN),
  pace: z.enum(PACE),
  speakingBand: z
    .number()
    .min(SPEAKING_BAND.MIN)
    .max(SPEAKING_BAND.MAX)
    .multipleOf(BAND_STEP)
    .optional(),
})
