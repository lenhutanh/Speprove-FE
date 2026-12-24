import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { ForecastCueCardView } from '@/features/forecast/components/admin/forecast-unit-view'

export default async function AdminForecastCueCardPage({
  params,
}: {
  params: Promise<{ id: string; linkId: string }>
}) {
  const { id, linkId } = await params

  return (
    <PermissionGuard permission={PERMISSION.FORECAST.LIST}>
      <ForecastCueCardView forecastId={id} linkId={linkId} />
    </PermissionGuard>
  )
}
