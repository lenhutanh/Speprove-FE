import { CREDIT_PACKAGE_STATUS } from '@/features/billing/credit-package.constants'

export type CreditPackageStatus =
  (typeof CREDIT_PACKAGE_STATUS)[keyof typeof CREDIT_PACKAGE_STATUS]

export interface CreditPackage {
  id: string
  amount: number
  bonusPercent: number
  points: number
}

export interface AdminCreditPackage extends CreditPackage {
  status: CreditPackageStatus
  updatedAt: string
}

export type CreditPackagePayload = {
  amount: number
  bonusPercent: number
}

export type SetCreditPackageStatusPayload = {
  status: Exclude<CreditPackageStatus, typeof CREDIT_PACKAGE_STATUS.DRAFT>
}
