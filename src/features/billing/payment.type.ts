import {
  PaymentMethodType,
  PaymentStatus,
  RecheckResult,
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

export type AdminPayment = {
  id: string
  orderCode: number
  user: { id: string; email: string; fullName: string } | null
  amount: number
  points: number
  method: PaymentMethodType
  status: PaymentStatus
  description: string
  externalId: string
  bankReferences: string[]
  createdAt: string
  expiresAt: string
  paidAt: string | null
}

export type PaymentSummaryQuery = {
  search?: string
  from?: string
  to?: string
}

export type AdminPaymentListQuery = PaymentSummaryQuery & {
  status?: PaymentStatus
  page?: number
  limit?: number
}

export type PaymentSummary = Record<PaymentStatus, number> & { total: number }

export type PaymentRecheck = {
  payment: AdminPayment
  result: RecheckResult
  provider: { status: string; amountPaid: number } | null
}
