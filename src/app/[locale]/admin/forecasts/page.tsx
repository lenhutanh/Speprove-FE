import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { ForecastListView } from '@/features/forecast/components/admin/forecast-list-view'

export default function AdminForecastsPage() {
  return (
    <PermissionGuard permission={PERMISSION.FORECAST.LIST}>
      <ForecastListView />
    </PermissionGuard>
  )
}
