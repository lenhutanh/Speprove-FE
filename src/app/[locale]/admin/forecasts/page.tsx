import { PermissionGuard } from '@/components/shared/permission-guard'
import { ForecastListView } from '@/features/forecast/components/admin/forecast-list-view'
import { FORECAST_PERMISSION } from '@/features/forecast/forecast.constants'

export default function AdminForecastsPage() {
  return (
    <PermissionGuard permission={FORECAST_PERMISSION.LIST}>
      <ForecastListView />
    </PermissionGuard>
  )
}
