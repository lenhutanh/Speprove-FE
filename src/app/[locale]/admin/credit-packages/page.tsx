import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { CreditPackageListView } from '@/features/billing/components/admin/credit-package-list-view'

export default function AdminCreditPackagesPage() {
  return (
    <PermissionGuard permission={PERMISSION.CREDIT_PACKAGE.LIST}>
      <CreditPackageListView />
    </PermissionGuard>
  )
}
