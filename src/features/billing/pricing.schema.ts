import { z } from 'zod'
import { PRICING_LIMITS } from './pricing.constants'

export const updatePricingSchema = z.object({
  points: z
    .number({ message: 'Vui lòng nhập số credit' })
    .int('Số credit phải là số nguyên')
    .min(
      PRICING_LIMITS.POINTS_MIN,
      `Số credit tối thiểu là ${PRICING_LIMITS.POINTS_MIN}`,
    )
    .max(
      PRICING_LIMITS.POINTS_MAX,
      `Số credit tối đa là ${PRICING_LIMITS.POINTS_MAX}`,
    ),
})

export type UpdatePricingFormValues = z.infer<typeof updatePricingSchema>
