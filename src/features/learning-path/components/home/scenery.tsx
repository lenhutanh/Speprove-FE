import type { Point, RoadKind, RoadShape } from './road.util'

const TREE_COLORS = ['fill-tree-1', 'fill-tree-2', 'fill-tree-3'] as const

function Tree({ x, y, size, tone }: Point & { size: number; tone: number }) {
  return (
    <g>
      <path
        d={`M${x} ${y} v${size * 1.7}`}
        className='stroke-trunk'
        strokeWidth={size / 4}
        strokeLinecap='round'
      />
      <circle cx={x} cy={y} r={size} className={TREE_COLORS[tone]} />
    </g>
  )
}

const ROW_HILLS: Record<RoadKind, [far: string, near: string]> = {
  step: [
    'M0 150 C 160 90 300 120 460 130 S 740 20 900 40 S 1020 60 1048 50 V312 H0Z',
    'M0 204 C 140 168 300 186 480 200 S 800 150 1048 118 V312 H0Z',
  ],
  journey: [
    'M0 190 C 200 150 380 150 560 90 S 860 10 1048 20 V312 H0Z',
    'M0 226 C 200 206 420 190 640 128 S 900 60 1048 60 V312 H0Z',
  ],
}

/** Trees stand between two stops, so they never cover a label or the pin. */
function RowTrees({ stops }: { stops: Point[] }) {
  const gaps = stops.slice(1).map((stop, index) => ({
    x: (stop.x + stops[index].x) / 2,
    above: Math.min(stop.y, stops[index].y) - 52,
    below: Math.max(stop.y, stops[index].y) + 40,
  }))
  const first = gaps.at(0)
  const middle = gaps.at(Math.floor(gaps.length / 2) - 1)
  const last = gaps.at(-1)

  return (
    <>
      {first && <Tree x={first.x} y={first.above} size={20} tone={0} />}
      {middle && <Tree x={middle.x} y={middle.below} size={15} tone={0} />}
      {last && <Tree x={last.x} y={last.above} size={18} tone={1} />}
    </>
  )
}

export function RowScenery({
  kind,
  shape,
}: {
  kind: RoadKind
  shape: RoadShape
}) {
  const [far, near] = ROW_HILLS[kind]
  return (
    <>
      <path d={far} className='fill-hill-1' />
      <path d={near} className='fill-hill-2' />
      <RowTrees stops={shape.stops} />
    </>
  )
}

/** The hills of the tall road, stretched over the whole width. */
export function ColumnHills() {
  return (
    <svg
      aria-hidden
      viewBox='0 0 390 636'
      preserveAspectRatio='none'
      className='absolute inset-0 size-full'
    >
      <path
        d='M0 60 C 90 20 200 44 270 30 S 360 10 390 20 V636 H0Z'
        className='fill-hill-1'
      />
      <path
        d='M0 210 C 110 170 250 220 390 180 V636 H0Z'
        className='fill-hill-2'
      />
      <path
        d='M0 400 C 130 360 260 420 390 380 V636 H0Z'
        className='fill-hill-3'
      />
    </svg>
  )
}

/** One tree on the side of the road that has no label. */
export function ColumnTrees({ shape }: { shape: RoadShape }) {
  return shape.stops
    .filter((_, index) => index % 3 !== 2)
    .map(({ x, y }, index) => (
      <Tree
        key={y}
        x={x < shape.width / 2 ? 338 : 52}
        y={y - 14}
        size={[20, 16, 18][index % 3]}
        tone={index % 3}
      />
    ))
}
