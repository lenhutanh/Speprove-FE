import { z } from 'zod'
import {
  PERMISSION_CODE_PATTERN,
  PERMISSION_LIMITS,
} from './permission.constants'

export const permissionGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(
      PERMISSION_LIMITS.GROUP_NAME_MIN,
      `Tên mục tối thiểu ${PERMISSION_LIMITS.GROUP_NAME_MIN} ký tự`,
    )
    .max(
      PERMISSION_LIMITS.GROUP_NAME_MAX,
      `Tên mục tối đa ${PERMISSION_LIMITS.GROUP_NAME_MAX} ký tự`,
    ),
})

export const permissionSchema = z.object({
  code: z
    .string()
    .trim()
    .max(
      PERMISSION_LIMITS.CODE_MAX,
      `Mã tối đa ${PERMISSION_LIMITS.CODE_MAX} ký tự`,
    )
    .regex(
      PERMISSION_CODE_PATTERN,
      'Mã dạng TÀI_NGUYÊN:HÀNH_ĐỘNG, viết hoa, không dấu',
    ),
  name: z
    .string()
    .trim()
    .min(
      PERMISSION_LIMITS.NAME_MIN,
      `Tên tối thiểu ${PERMISSION_LIMITS.NAME_MIN} ký tự`,
    )
    .max(
      PERMISSION_LIMITS.NAME_MAX,
      `Tên tối đa ${PERMISSION_LIMITS.NAME_MAX} ký tự`,
    ),
  description: z
    .string()
    .trim()
    .max(
      PERMISSION_LIMITS.DESCRIPTION_MAX,
      `Mô tả tối đa ${PERMISSION_LIMITS.DESCRIPTION_MAX} ký tự`,
    ),
  permissionGroupId: z.string().min(1, 'Chọn mục cho quyền này'),
})

export type PermissionGroupFormValues = z.infer<typeof permissionGroupSchema>
export type PermissionFormValues = z.infer<typeof permissionSchema>
