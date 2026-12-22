import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { PricingListView } from '@/features/billing/components/admin/pricing-list-view'

export default function AdminPricingPage() {
  return (
    <PermissionGuard permission={PERMISSION.PRICING.UPDATE}>
      <PricingListView />
    </PermissionGuard>
  )
}
