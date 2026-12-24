'use client'

import { ForecastPart1View } from '@/features/forecast/components/forecast-part1-view'

interface TopicListSectionProps {
  forecastId: string
  forecastSlug: string
}

export default function TopicListSection({
  forecastId,
  forecastSlug,
}: TopicListSectionProps) {
  return (
    <ForecastPart1View forecastId={forecastId} forecastSlug={forecastSlug} />
  )
}
