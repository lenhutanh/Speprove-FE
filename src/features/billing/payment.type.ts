import {
  PaymentMethodType,
  PaymentStatus,
} from '@/features/billing/payment.constants'
import { createPaymentSchema } from '@/features/billing/payment.schema'
import z from 'zod'

export type CreatePaymentType = z.infer<typeof createPaymentSchema>

export type PaymentResponse = {
  id: string
  orderCode: number
  amount: number
  points: number
  status: PaymentStatus
  method: PaymentMethodType
  expiresAt: string
  createdAt: string
  qrCode: string
  accountName: string
  accountNumber: string
  bin: string
  description: string
}

export type PaymentUpdatedEvent = {
  paymentId: string
  status: PaymentStatus
}
