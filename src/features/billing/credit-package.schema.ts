import { formatVnd } from '@/utils'
import { z } from 'zod'
import { CREDIT_PACKAGE_LIMITS } from './credit-package.constants'

export const creditPackageSchema = z.object({
  amount: z
    .number({ message: 'Vui lòng nhập giá' })
    .int('Giá phải là số nguyên')
    .min(
      CREDIT_PACKAGE_LIMITS.AMOUNT_MIN,
      `Giá tối thiểu là ${formatVnd(CREDIT_PACKAGE_LIMITS.AMOUNT_MIN)}`,
    )
    .max(
      CREDIT_PACKAGE_LIMITS.AMOUNT_MAX,
      `Giá tối đa là ${formatVnd(CREDIT_PACKAGE_LIMITS.AMOUNT_MAX)}`,
    )
    .refine(
      (value) => value % CREDIT_PACKAGE_LIMITS.AMOUNT_STEP === 0,
      `Giá phải chia hết cho ${CREDIT_PACKAGE_LIMITS.AMOUNT_STEP}`,
    ),
  bonusPercent: z
    .number({ message: 'Vui lòng nhập % tặng thêm' })
    .int('% tặng thêm phải là số nguyên')
    .min(0, '% tặng thêm không được âm')
    .max(
      CREDIT_PACKAGE_LIMITS.BONUS_PERCENT_MAX,
      `% tặng thêm tối đa là ${CREDIT_PACKAGE_LIMITS.BONUS_PERCENT_MAX}`,
    ),
})

export type CreditPackageFormValues = z.infer<typeof creditPackageSchema>
