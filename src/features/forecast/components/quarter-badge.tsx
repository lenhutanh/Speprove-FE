import { Badge } from '@/components/ui/badge'
import { isCurrentQuarter } from '@/features/forecast/forecast.util'
import type { ForecastType } from '@/types'

/** Says that a set is the one of this quarter, nothing for an older set. */
export function QuarterBadge({ forecast }: { forecast: ForecastType }) {
  if (!isCurrentQuarter(forecast)) return null

  return (
    <Badge variant='soft' className='rounded-lg px-2.5 py-1 font-semibold'>
      Quý này
    </Badge>
  )
}
