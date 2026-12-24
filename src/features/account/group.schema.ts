import { z } from 'zod'
import { GROUP_LIMITS } from './group.constants'

export const groupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(
      GROUP_LIMITS.NAME_MIN,
      `Tên nhóm tối thiểu ${GROUP_LIMITS.NAME_MIN} ký tự`,
    )
    .max(
      GROUP_LIMITS.NAME_MAX,
      `Tên nhóm tối đa ${GROUP_LIMITS.NAME_MAX} ký tự`,
    ),
  description: z
    .string()
    .trim()
    .max(
      GROUP_LIMITS.DESCRIPTION_MAX,
      `Mô tả tối đa ${GROUP_LIMITS.DESCRIPTION_MAX} ký tự`,
    ),
  permissionIds: z.array(z.string()),
})

export const groupInfoSchema = groupSchema.omit({ permissionIds: true })

export type GroupInfoValues = z.infer<typeof groupInfoSchema>
export type GroupFormValues = z.infer<typeof groupSchema>
