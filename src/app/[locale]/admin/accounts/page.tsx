import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { AccountListView } from '@/features/account/components/admin/account-list-view'

export default function AdminAccountsPage() {
  return (
    <PermissionGuard permission={PERMISSION.ACCOUNT.LIST}>
      <AccountListView />
    </PermissionGuard>
  )
}
