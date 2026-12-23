import { PART2_CATEGORY, PART_GROUP } from '@/constants'
import {
  FORECAST_LIMITS,
  latestForecastYear,
} from '@/features/forecast/forecast.constants'
import z from 'zod'
import { baseQuerySchema, paginationSchema } from './base.query'

export const forecastDetailQuerySchema = baseQuerySchema
  .extend({
    part: z.enum([PART_GROUP.PART1, PART_GROUP.PART2]).catch(PART_GROUP.PART1),
    category: z.enum(PART2_CATEGORY).optional().catch(undefined),
    unit: z.string().optional(),
    unpracticed: z.literal('1').optional().catch(undefined),
  })
  .merge(paginationSchema)

export const forecastListQuerySchema = baseQuerySchema.extend({
  year: z.coerce
    .number()
    .int()
    .min(FORECAST_LIMITS.YEAR_MIN)
    .max(latestForecastYear())
    .optional()
    .catch(undefined),
  sortOrder: z.enum(['asc', 'desc']).default('desc').catch('desc'),
})
