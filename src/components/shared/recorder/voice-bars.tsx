'use client'

import { useEffect, useRef } from 'react'

const BAR_COUNT = 9
const MIN_HEIGHT = 0.2
/** A voice sits in the lower half of the spectrum */
const VOICE_RANGE = 0.5

/** Bars that move with the voice, so the speaker sees that the microphone works. */
export function VoiceBars({ analyser }: { analyser: AnalyserNode | null }) {
  const barsRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!analyser) return

    const levels = new Uint8Array(analyser.frequencyBinCount)
    const step = Math.floor((levels.length * VOICE_RANGE) / BAR_COUNT)
    let frame = requestAnimationFrame(function draw() {
      analyser.getByteFrequencyData(levels)
      Array.from(barsRef.current?.children ?? []).forEach((bar, index) => {
        const level = levels[index * step] / 255
        ;(bar as HTMLElement).style.transform =
          `scaleY(${Math.max(MIN_HEIGHT, level)})`
      })
      frame = requestAnimationFrame(draw)
    })
    return () => cancelAnimationFrame(frame)
  }, [analyser])

  return (
    <span ref={barsRef} aria-hidden className='flex h-12 items-center gap-1'>
      {Array.from({ length: BAR_COUNT }, (_, index) => (
        <span
          key={index}
          className='bg-tree-2 h-full w-1.25 rounded-full'
          style={{ transform: `scaleY(${MIN_HEIGHT})` }}
        />
      ))}
    </span>
  )
}
