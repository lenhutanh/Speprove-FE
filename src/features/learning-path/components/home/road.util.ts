export type Point = { x: number; y: number }

export type RoadShape = {
  width: number
  height: number
  /** Where the road enters the picture */
  start: Point
  stops: Point[]
  /** The gift at the end, when the road has one */
  end: Point | null
}

export type RoadKind = 'step' | 'journey'

const ROW = { width: 1048, height: 312 }
const COLUMN = { width: 390, left: 150, right: 250, top: 48, bottom: 150 }
const COLUMN_GAP: Record<RoadKind, number> = { step: 66, journey: 104 }

const spread = (from: number, to: number, index: number, count: number) =>
  count === 1 ? from : from + ((to - from) * index) / (count - 1)

/** Left to right: a step waves gently to its gift, the journey climbs to the target. */
export function rowShape(kind: RoadKind, count: number): RoadShape {
  const isStep = kind === 'step'
  const stops = Array.from({ length: count }, (_, index) => {
    if (!isStep) {
      return {
        x: spread(100, 930, index, count),
        y: spread(238, 84, index, count),
      }
    }
    const progress = spread(0, 1, index, count)
    return {
      x: spread(96, 858, index, count),
      y: 206 - 30 * progress ** 2 + (index % 2 === 0 ? 20 : -24),
    }
  })
  return {
    ...ROW,
    start: { x: -20, y: stops[0].y + 12 },
    stops,
    end: isStep ? { x: 962, y: 92 } : null,
  }
}

/** Bottom to top, on narrow screens; the road grows with the number of stops. */
export function columnShape(kind: RoadKind, count: number): RoadShape {
  const { width, left, right, top, bottom } = COLUMN
  const gap = COLUMN_GAP[kind]
  const hasEnd = kind === 'step'
  const firstY = top + gap * (hasEnd ? count : count - 1)
  return {
    width,
    height: firstY + bottom,
    start: { x: 200, y: firstY + bottom + 20 },
    stops: Array.from({ length: count }, (_, index) => ({
      x: index % 2 === 0 ? left : right,
      y: firstY - gap * index,
    })),
    end: hasEnd ? { x: 200, y: top } : null,
  }
}

/** A smooth line through the points that runs straight at each of them. */
export function roadPath(points: Point[], isColumn: boolean): string {
  const [first, ...rest] = points
  let previous = first
  const curves = rest.map((point) => {
    const { x, y } = previous
    const middle = isColumn ? (y + point.y) / 2 : (x + point.x) / 2
    previous = point
    return isColumn
      ? `C ${x} ${middle} ${point.x} ${middle} ${point.x} ${point.y}`
      : `C ${middle} ${y} ${middle} ${point.y} ${point.x} ${point.y}`
  })
  return [`M ${first.x} ${first.y}`, ...curves].join(' ')
}
