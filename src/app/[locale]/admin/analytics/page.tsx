import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { AnalyticsView } from '@/features/analytics/components/analytics-view'

export default function AdminAnalyticsPage() {
  return (
    <PermissionGuard permission={PERMISSION.ATTEMPT.LIST}>
      <AnalyticsView />
    </PermissionGuard>
  )
}
