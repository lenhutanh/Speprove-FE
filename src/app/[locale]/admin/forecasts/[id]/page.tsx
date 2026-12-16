import { PermissionGuard } from '@/components/shared/permission-guard'
import { ForecastDetailView } from '@/features/forecast/components/admin/forecast-detail-view'
import { FORECAST_PERMISSION } from '@/features/forecast/forecast.constants'

export default async function AdminForecastDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard permission={FORECAST_PERMISSION.LIST}>
      <ForecastDetailView forecastId={id} />
    </PermissionGuard>
  )
}
