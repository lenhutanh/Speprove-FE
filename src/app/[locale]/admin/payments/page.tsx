import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { PaymentListView } from '@/features/billing/components/admin/payment-list-view'

export default function AdminPaymentsPage() {
  return (
    <PermissionGuard permission={PERMISSION.PAYMENT.LIST}>
      <PaymentListView />
    </PermissionGuard>
  )
}
