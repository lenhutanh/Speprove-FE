import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { ForecastTopicView } from '@/features/forecast/components/admin/forecast-unit-view'

export default async function AdminForecastTopicPage({
  params,
}: {
  params: Promise<{ id: string; linkId: string }>
}) {
  const { id, linkId } = await params

  return (
    <PermissionGuard permission={PERMISSION.FORECAST.LIST}>
      <ForecastTopicView forecastId={id} linkId={linkId} />
    </PermissionGuard>
  )
}
