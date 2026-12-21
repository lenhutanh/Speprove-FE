import { PermissionGuard } from '@/components/shared/permission-guard'
import { PricingListView } from '@/features/billing/components/admin/pricing-list-view'
import { PRICING_PERMISSION } from '@/features/billing/pricing.constants'

export default function AdminPricingPage() {
  return (
    <PermissionGuard permission={PRICING_PERMISSION.UPDATE}>
      <PricingListView />
    </PermissionGuard>
  )
}
