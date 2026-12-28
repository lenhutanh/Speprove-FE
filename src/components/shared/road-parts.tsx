import { cn } from 'cn'

interface RoadLineProps {
  d: string
  width?: number
  className?: string
  nonScaling?: boolean
}

/** A road with its dashed middle line, inside an svg. */
export function RoadLine({
  d,
  width,
  className,
  nonScaling = false,
}: RoadLineProps) {
  const vectorEffect = nonScaling ? 'non-scaling-stroke' : undefined

  return (
    <g fill='none'>
      <path
        d={d}
        className={cn('stroke-road', className)}
        strokeWidth={width}
        strokeLinecap='round'
        vectorEffect={vectorEffect}
      />
      <path
        d={d}
        className='stroke-road-dash'
        strokeWidth='3'
        strokeDasharray='12 12'
        vectorEffect={vectorEffect}
      />
    </g>
  )
}

/** The goal at the end of a road. `x` and `y` are where the pole stands. */
export function RoadFlag({
  x,
  y,
  height,
}: {
  x: number
  y: number
  height: number
}) {
  const top = y - height
  return (
    <>
      <path
        d={`M${x} ${y} V${top}`}
        className='stroke-pole'
        strokeWidth='6'
        strokeLinecap='round'
      />
      <path
        d={`M${x + 3} ${top} l${height * 0.75} ${height * 0.2} l${-height * 0.75} ${height * 0.22} Z`}
        className='fill-coin'
      />
    </>
  )
}
