import { cn } from 'cn'

const PIECES = [
  'M-600 68 H 40',
  'M40 68 C 100 68 120 48 180 48',
  'M180 48 C 240 48 260 68 320 68',
  'M320 68 C 380 68 400 48 460 48',
  'M460 48 C 520 48 540 68 600 68',
  'M600 68 H 1240',
]
const STOPS = [
  { x: 40, y: 68 },
  { x: 180, y: 48 },
  { x: 320, y: 68 },
  { x: 460, y: 48 },
  { x: 600, y: 68 },
]

/** The progress bar of the survey, drawn as the road that comes after it. */
export default function SurveyRoad({ step }: { step: number }) {
  return (
    <div
      role='progressbar'
      aria-label='Khảo sát'
      aria-valuemin={0}
      aria-valuemax={STOPS.length}
      aria-valuenow={step}
      className='relative mx-auto aspect-[640/110] w-full max-w-160'
    >
      <svg
        aria-hidden
        viewBox='0 0 640 110'
        fill='none'
        className='absolute inset-0 size-full overflow-visible'
      >
        <path
          d='M-600 78 C -300 50 100 84 320 74 S 900 54 1240 76 V140 H-600Z'
          className='fill-hill-2'
        />
        <g strokeWidth='22' strokeLinecap='round'>
          {PIECES.map((d) => (
            <path key={d} d={d} className='stroke-road' />
          ))}
          {PIECES.slice(0, step + 1).map((d) => (
            <path key={d} d={d} className='stroke-road-done' />
          ))}
        </g>
        {STOPS.map(({ x, y }, index) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={index === step ? 17 : 12}
            strokeWidth='4'
            className={cn(
              index < step && 'fill-primary stroke-road',
              index === step && 'fill-pin stroke-road',
              index > step && 'fill-card stroke-road-dash',
            )}
          />
        ))}
      </svg>
    </div>
  )
}
