import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { GroupDetailView } from '@/features/account/components/admin/group-detail-view'

export default async function AdminGroupPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard permission={PERMISSION.GROUP.LIST}>
      <GroupDetailView groupId={id} />
    </PermissionGuard>
  )
}
