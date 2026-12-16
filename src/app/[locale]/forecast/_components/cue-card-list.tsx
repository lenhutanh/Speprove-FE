'use client'

import { ForecastPart23View } from '@/features/forecast/components/forecast-part23-view'

interface CueCardListSectionProps {
  forecastId: string
  forecastSlug: string
}

export default function CueCardListSection({
  forecastId,
  forecastSlug,
}: CueCardListSectionProps) {
  return (
    <ForecastPart23View forecastId={forecastId} forecastSlug={forecastSlug} />
  )
}
