import { PermissionGuard } from '@/components/shared/permission-guard'
import { CreditPackageListView } from '@/features/billing/components/admin/credit-package-list-view'
import { CREDIT_PACKAGE_PERMISSION } from '@/features/billing/credit-package.constants'

export default function AdminCreditPackagesPage() {
  return (
    <PermissionGuard permission={CREDIT_PACKAGE_PERMISSION.LIST}>
      <CreditPackageListView />
    </PermissionGuard>
  )
}
