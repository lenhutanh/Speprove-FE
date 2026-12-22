import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { GroupListView } from '@/features/account/components/admin/group-list-view'

export default function AdminGroupsPage() {
  return (
    <PermissionGuard permission={PERMISSION.GROUP.LIST}>
      <GroupListView />
    </PermissionGuard>
  )
}
