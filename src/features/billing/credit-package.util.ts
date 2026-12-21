import { CREDIT_PACKAGE_STATUS } from '@/features/billing/credit-package.constants'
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
