import type { updateProfileSchema } from '@/features/account/account.schema'
import { z } from 'zod'

export type UpdateProfileType = z.infer<typeof updateProfileSchema>
