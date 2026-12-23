import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { ForecastDetailView } from '@/features/forecast/components/admin/forecast-detail-view'

export default async function AdminForecastDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard permission={PERMISSION.FORECAST.LIST}>
      <ForecastDetailView forecastId={id} />
    </PermissionGuard>
  )
}
