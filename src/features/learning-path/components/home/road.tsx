'use client'

import {
  STOP_STATE,
  type StopState,
} from '@/features/learning-path/learning-path.constants'
import { useMediaQuery } from '@/hooks'
import { cn } from 'cn'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import {
  columnShape,
  roadPath,
  rowShape,
  type Point,
  type RoadKind,
} from './road.util'
import { ColumnHills, ColumnTrees, RowScenery } from './scenery'

export interface RoadMark {
  key: string
  state: StopState
  /** Inside the circle */
  mark: ReactNode
  title: string
  caption?: ReactNode
  isGoal?: boolean
  isSelected?: boolean
  onSelect?: () => void
}

interface RoadProps {
  kind: RoadKind
  label: string
  marks: RoadMark[]
  /** What waits at the end of a step */
  end?: { icon: ReactNode; label: ReactNode }
  /** Something far away on the wide picture */
  horizon?: ReactNode
  /** The low, wide picture on every screen: titles only, and none on phones */
  isCompact?: boolean
}

// With more stops than this on one line, only the next one keeps its label
const LABELS_MAX = 7

const CIRCLE_CLASS: Record<StopState, string> = {
  DONE: 'bg-primary text-primary-foreground border-card dark:border-mint',
  NEXT: 'bg-card text-primary border-primary',
  LATER: 'bg-card text-muted-foreground border-road-dash',
}

function MapPin() {
  return (
    <svg
      role='img'
      aria-label='Bạn đang ở đây'
      viewBox='0 0 32 40'
      className='absolute bottom-full left-1/2 mb-0.5 h-12 w-10 -translate-x-1/2'
    >
      <path
        d='M16 39 C16 39 30 25 30 14.8 A14 14 0 1 0 2 14.8 C2 25 16 39 16 39Z'
        className='fill-pin'
      />
      <circle cx='16' cy='14.8' r='5.4' fill='white' />
    </svg>
  )
}

function RoadStop({
  mark,
  hasPin,
  size,
  labelSide,
}: {
  mark: RoadMark
  hasPin: boolean
  size: number
  labelSide: 'below' | 'left' | 'right' | null
}) {
  const { state, title, caption, isGoal, isSelected, onSelect } = mark
  const circleClass = cn(
    'grid shrink-0 place-items-center rounded-full border-4 text-lg font-bold tabular-nums',
    CIRCLE_CLASS[state],
    isGoal && state !== STOP_STATE.DONE && 'bg-coin border-card text-[#451a03]',
    isSelected && 'ring-primary/30 ring-5',
    size < 40 && 'border-2 text-xs',
  )
  const style: CSSProperties = { width: size, height: size }

  return (
    <>
      {hasPin && <MapPin />}
      {onSelect ? (
        <button
          type='button'
          aria-pressed={isSelected}
          aria-label={
            typeof caption === 'string' ? `${title}, ${caption}` : title
          }
          onClick={onSelect}
          className={cn(
            circleClass,
            'focus-visible:ring-ring cursor-pointer outline-none focus-visible:ring-4',
          )}
          style={style}
        >
          {mark.mark}
        </button>
      ) : (
        <span className={circleClass} style={style}>
          {mark.mark}
        </span>
      )}
      {labelSide && (
        <span
          aria-hidden={Boolean(onSelect)}
          className={cn(
            'text-leaf absolute text-sm leading-tight whitespace-nowrap',
            labelSide === 'below' &&
              'top-full left-1/2 mt-1 -translate-x-1/2 text-center',
            labelSide === 'left' &&
              'top-1/2 right-full mr-2.5 -translate-y-1/2 text-right',
            labelSide === 'right' &&
              'top-1/2 left-full ml-2.5 -translate-y-1/2',
          )}
        >
          <strong className='text-foreground block'>{title}</strong>
          {caption}
        </span>
      )}
    </>
  )
}

export default function Road({
  kind,
  label,
  marks,
  end,
  horizon,
  isCompact = false,
}: RoadProps) {
  const isWide = useMediaQuery('(min-width: 1024px)')
  const isRow = isWide || isCompact
  const current = useRef<HTMLLIElement>(null)
  const shape = isRow
    ? rowShape(kind, marks.length)
    : columnShape(kind, marks.length)
  const { width, height, start, stops, end: endPoint } = shape

  const next = marks.findIndex((mark) => mark.state === STOP_STATE.NEXT)
  const lastDone = marks.findLastIndex((mark) => mark.state === STOP_STATE.DONE)
  const position = kind === 'step' && next >= 0 ? next : lastDone
  const isCrowded = isRow && marks.length > (isWide ? LABELS_MAX : 5)
  const size = !isCrowded ? 54 : !isWide ? 28 : marks.length > 10 ? 36 : 44

  const whole = roadPath(
    [start, ...stops, ...(endPoint ? [endPoint] : [])],
    !isRow,
  )
  const done = roadPath([start, ...stops.slice(0, position + 1)], !isRow)

  // A tall road starts at the bottom, which may be under the bar with the next session
  useEffect(() => {
    if (!isRow) current.current?.scrollIntoView?.({ block: 'nearest' })
  }, [isRow, position])

  const place = ({ x, y }: Point): CSSProperties => ({
    left: `${(x / width) * 100}%`,
    top: `${(y / height) * 100}%`,
  })

  return (
    <div className='relative overflow-hidden'>
      {!isRow && <ColumnHills />}
      <div
        className={cn(
          'relative',
          !isRow && 'left-1/2 w-[390px] -translate-x-1/2',
        )}
        style={isRow ? { aspectRatio: `${width} / ${height}` } : { height }}
      >
        <svg
          aria-hidden
          viewBox={`0 0 ${width} ${height}`}
          fill='none'
          className='absolute inset-0 size-full'
        >
          {isRow ? (
            <RowScenery kind={kind} shape={shape} />
          ) : (
            <ColumnTrees shape={shape} />
          )}
          {isRow && horizon}
          <g strokeWidth={isRow ? 34 : 28} strokeLinecap='round'>
            <path d={whole} className='stroke-road' />
            <path d={done} className='stroke-road-done' />
          </g>
          <g strokeWidth='3' strokeDasharray='12 12'>
            <path d={whole} className='stroke-road-dash' />
            <path d={done} className='stroke-road-done' />
            <path d={done} stroke='#d1fae5' />
          </g>
        </svg>
        <ol aria-label={label}>
          {marks.map((mark, index) => {
            const isNext = mark.state === STOP_STATE.NEXT
            const outerSide = index % 2 === 0 ? 'left' : 'right'
            const hasLabel =
              (isWide || !isCompact) &&
              (!isCrowded || isNext || Boolean(mark.isGoal))
            return (
              <li
                key={mark.key}
                ref={index === position ? current : undefined}
                aria-current={index === position ? 'step' : undefined}
                className='absolute -translate-x-1/2 -translate-y-1/2 scroll-mt-32 scroll-mb-68'
                style={place(stops[index])}
              >
                <RoadStop
                  mark={isCompact ? { ...mark, caption: undefined } : mark}
                  hasPin={index === position}
                  size={isNext && kind === 'step' ? size + 8 : size}
                  labelSide={hasLabel ? (isRow ? 'below' : outerSide) : null}
                />
              </li>
            )
          })}
          {end && endPoint && (
            <li
              className='absolute -translate-x-1/2 -translate-y-1/2'
              style={place(endPoint)}
            >
              <span className='bg-coin grid size-13 place-items-center rounded-full text-[#451a03]'>
                {end.icon}
              </span>
              <span
                className={cn(
                  'absolute text-sm font-bold whitespace-nowrap',
                  isRow
                    ? 'top-full left-1/2 mt-1 -translate-x-1/2'
                    : 'top-1/2 left-full ml-2.5 -translate-y-1/2',
                )}
              >
                {end.label}
              </span>
            </li>
          )}
        </ol>
      </div>
    </div>
  )
}
