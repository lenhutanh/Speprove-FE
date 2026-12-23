'use client'

import { useEffect, useRef } from 'react'

const STEPS = 24
const LOUDEST = 255

/** A row of lights that follows how loud the microphone hears the speaker. */
export function LevelMeter({ analyser }: { analyser: AnalyserNode | null }) {
  const lightsRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const lights = Array.from(lightsRef.current?.children ?? [])
    if (!analyser) return

    const levels = new Uint8Array(analyser.frequencyBinCount)
    let frame = requestAnimationFrame(function draw() {
      analyser.getByteFrequencyData(levels)
      const lit = (Math.max(...levels) / LOUDEST) * STEPS
      lights.forEach((light, index) =>
        light.toggleAttribute('data-lit', index < lit),
      )
      frame = requestAnimationFrame(draw)
    })
    return () => {
      cancelAnimationFrame(frame)
      lights.forEach((light) => light.removeAttribute('data-lit'))
    }
  }, [analyser])

  return (
    <span ref={lightsRef} aria-hidden className='flex min-w-48 flex-1 gap-0.75'>
      {Array.from({ length: STEPS }, (_, index) => (
        <span
          key={index}
          className='bg-border data-lit:bg-tree-2 h-4.5 flex-1 rounded-[3px]'
        />
      ))}
    </span>
  )
}
