import { describe, expect, it } from 'vitest'
import { columnShape, roadPath, rowShape } from './road.util'

describe('road shapes', () => {
  it.each([1, 5, 6, 14])(
    'keeps %s stops inside the wide picture, from left to right',
    (count) => {
      const { stops, width, height, end } = rowShape('step', count)

      expect(stops).toHaveLength(count)
      const xs = [...stops, end!].map((point) => point.x)
      expect(xs).toEqual(xs.toSorted((a, b) => a - b))
      for (const { x, y } of stops) {
        expect(x).toBeGreaterThan(0)
        expect(x).toBeLessThan(width)
        expect(y).toBeGreaterThan(60)
        expect(y).toBeLessThan(height - 40)
      }
    },
  )

  it('lets the journey climb to the target without a gift', () => {
    const { stops, end } = rowShape('journey', 4)
    const ys = stops.map((point) => point.y)

    expect(ys).toEqual(ys.toSorted((a, b) => b - a))
    expect(end).toBeNull()
  })

  it('makes the tall road longer with every stop, from bottom to top', () => {
    const short = columnShape('step', 6)
    const long = columnShape('step', 14)

    expect(long.height).toBeGreaterThan(short.height)
    expect(long.stops[0].y).toBeGreaterThan(long.stops[13].y)
    expect(long.stops[13].y).toBeGreaterThan(long.end!.y)
  })
})

describe('roadPath', () => {
  const points = [
    { x: 0, y: 10 },
    { x: 100, y: 50 },
  ]

  it('runs flat at the stops of the wide road and straight up at those of the tall one', () => {
    expect(roadPath(points, false)).toBe('M 0 10 C 50 10 50 50 100 50')
    expect(roadPath(points, true)).toBe('M 0 10 C 0 30 100 30 100 50')
  })
})
