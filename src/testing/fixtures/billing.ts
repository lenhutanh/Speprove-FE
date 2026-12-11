import { CreditPackage } from '@/features/billing/credit-package.type'
import { PaymentResponse } from '@/features/billing/payment.type'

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
