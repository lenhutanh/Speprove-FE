import { PART_GROUP } from '@/constants'
import z from 'zod'
import { baseQuerySchema, paginationSchema } from './base.query'

export const forecastDetailQuerySchema = baseQuerySchema
  .extend({
    part: z.nativeEnum(PART_GROUP).default(PART_GROUP.PART1),
  })
  .merge(paginationSchema)

export const forecastListQuerySchema = baseQuerySchema
