import { ForecastCard } from '@/features/forecast/components/forecast-card'
import route from '@/routes'
import type { ForecastType } from '@/types'

export default function ForecastList({
  forecasts,
}: {
  forecasts: ForecastType[]
}) {
  return (
    <div className='grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
      {forecasts?.map((forecast) => (
        <ForecastCard
          key={forecast.id}
          forecast={forecast}
          href={`${route.forecast}/${forecast.slug}.${forecast.id}`}
        />
      ))}
    </div>
  )
}
