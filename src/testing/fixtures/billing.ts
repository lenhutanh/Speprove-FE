import { CreditPackage } from '@/features/billing/credit-package.type'
import { PaymentResponse } from '@/features/billing/payment.type'
import type { PricingRule } from '@/features/billing/pricing.type'

export const mockPackages: CreditPackage[] = [
  {
    id: 'pkg-1',
    amount: 50000,
    points: 100,
    isActive: true,
  },
  {
    id: 'pkg-2',
    amount: 100000,
    points: 250,
    isActive: true,
  },
]

export const mockPayment: PaymentResponse = {
  id: 'pay-1',
  orderCode: 1700000000001,
  amount: 50000,
  points: 100,
  status: 'pending',
  method: 'bank_transfer',
  expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  createdAt: new Date().toISOString(),
  qrCode: '000201010212',
  accountName: 'SPEPROVE',
  accountNumber: '123456789',
  bin: '970436',
  description: 'Nap 100 diem',
}

export const mockCreditLogs = [
  {
    id: 'log-1',
    type: 'plus' as const,
    amount: 100,
    description: 'Nạp 100 điểm',
    refType: 'payment' as const,
    refId: 'pay-1',
    balanceBefore: 0,
    balanceAfter: 100,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
]

export const mockPricing: PricingRule[] = [
  { id: 'pr-1', type: 'PRACTICE', part: 1, points: 5 },
  { id: 'pr-2', type: 'PRACTICE', part: 2, points: 20 },
  { id: 'pr-3', type: 'PRACTICE', part: 3, points: 10 },
  { id: 'pr-4', type: 'MOCK', part: 1, points: 40 },
  { id: 'pr-5', type: 'MOCK', part: 2, points: 20 },
  { id: 'pr-6', type: 'MOCK', part: 3, points: 50 },
  { id: 'pr-7', type: 'MOCK', part: null, points: 100 },
]
