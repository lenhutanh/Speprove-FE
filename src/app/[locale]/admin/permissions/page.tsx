import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { PermissionListView } from '@/features/account/components/admin/permission-list-view'

export default function AdminPermissionsPage() {
  return (
    <PermissionGuard permission={PERMISSION.PERMISSION_GROUP.LIST}>
      <PermissionListView />
    </PermissionGuard>
  )
}
