import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { AccountDetailView } from '@/features/account/components/admin/account-detail-view'

export default async function AdminAccountPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard permission={PERMISSION.ACCOUNT.VIEW}>
      <AccountDetailView accountId={id} />
    </PermissionGuard>
  )
}
