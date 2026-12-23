import type { AdminCreditLogItem } from '@/features/billing/credit-log.type'
import type {
  AdminCreditPackage,
  CreditPackage,
} from '@/features/billing/credit-package.type'
import type {
  AdminPayment,
  PaymentSummary,
} from '@/features/billing/payment.type'
import { PaymentResponse } from '@/features/billing/payment.type'
import type { PricingRule } from '@/features/billing/pricing.type'

export const mockPackages: CreditPackage[] = [
  { id: 'pkg-1', amount: 50000, bonusPercent: 0, points: 500 },
  { id: 'pkg-2', amount: 100000, bonusPercent: 20, points: 1200 },
]

export const mockAdminPackages: AdminCreditPackage[] = [
  {
    id: 'pkg-draft',
    amount: 30000,
    bonusPercent: 10,
    points: 330,
    status: 'DRAFT',
    updatedAt: '2026-12-10T08:00:00.000Z',
  },
  {
    id: 'pkg-active',
    amount: 50000,
    bonusPercent: 15,
    points: 575,
    status: 'ACTIVE',
    updatedAt: '2026-12-11T08:00:00.000Z',
  },
  {
    id: 'pkg-paused',
    amount: 100000,
    bonusPercent: 0,
    points: 1000,
    status: 'INACTIVE',
    updatedAt: '2026-12-12T08:00:00.000Z',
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

const baseAdminPayment = {
  amount: 50000,
  points: 575,
  method: 'bank_transfer' as const,
  description: 'SP176600000000001',
  externalId: 'link-abc',
  createdAt: '2026-12-01T03:00:00.000Z',
  expiresAt: '2026-12-01T03:15:00.000Z',
}

export const mockAdminPayments: AdminPayment[] = [
  {
    ...baseAdminPayment,
    id: 'pay-expired',
    orderCode: 176600000000001,
    user: { id: 'acc-learner', email: 'an@example.com', fullName: 'Nguyen An' },
    status: 'expired',
    bankReferences: [],
    paidAt: null,
  },
  {
    ...baseAdminPayment,
    id: 'pay-success',
    orderCode: 176600000000002,
    user: null,
    status: 'success',
    bankReferences: ['FT123'],
    paidAt: '2026-12-01T03:01:00.000Z',
  },
]

export const mockPaymentSummary: PaymentSummary = {
  total: 172,
  success: 128,
  pending: 3,
  canceled: 12,
  expired: 29,
}

export const mockAdminCreditLogs: AdminCreditLogItem[] = [
  {
    id: 'log-admin',
    type: 'plus',
    amount: 575,
    description: 'Nạp 575 điểm',
    refType: 'payment',
    refId: 'pay-success',
    balanceBefore: 100,
    balanceAfter: 675,
    createdAt: '2026-12-02T03:00:00.000Z',
    actor: { id: 'acc-me', fullName: 'Le Minh' },
    orderCode: 176600000000002,
  },
  {
    id: 'log-system',
    type: 'plus',
    amount: 100,
    description: 'Quà tặng thành viên mới',
    refType: 'manual',
    balanceBefore: 0,
    balanceAfter: 100,
    createdAt: '2026-12-01T03:00:00.000Z',
    actor: null,
    orderCode: null,
  },
  {
    id: 'log-deleted',
    type: 'minus',
    amount: 5,
    description: 'Luyện tập Speaking Part 1',
    refType: 'usage',
    balanceBefore: 105,
    balanceAfter: 100,
    createdAt: '2026-12-01T02:00:00.000Z',
    actor: { id: 'acc-gone', fullName: null },
    orderCode: null,
  },
]
