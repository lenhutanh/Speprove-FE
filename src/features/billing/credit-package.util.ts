import {
  CREDIT_PACKAGE_STATUS,
  VND_PER_CREDIT,
} from '@/features/billing/credit-package.constants'
import type { AdminCreditPackage } from '@/features/billing/credit-package.type'

export const isLastActive = (
  packages: readonly AdminCreditPackage[],
  id: string,
): boolean => {
  const active = packages.filter(
    (item) => item.status === CREDIT_PACKAGE_STATUS.ACTIVE,
  )
  return active.length === 1 && active[0].id === id
}

/** The credits of a package before it is saved, counted as the backend does. */
export const computePoints = (amount: number, bonusPercent: number) =>
  Math.floor(((amount / VND_PER_CREDIT) * (100 + bonusPercent)) / 100)
