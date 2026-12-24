'use client'

import { VoiceBars } from '@/components/shared/voice-bars'
import { useAudio } from '@/hooks/use-audio'
import { useState, type ReactNode } from 'react'

interface ExaminerSpeakingProps {
  /** Played one after the other */
  sounds: string[]
  description: string
  onDone: () => void
  onFailed: () => void
  action?: ReactNode
}

export function ExaminerSpeaking({
  sounds,
  description,
  onDone,
  onFailed,
  action,
}: ExaminerSpeakingProps) {
  const [index, setIndex] = useState(0)

  useAudio({
    url: sounds[index],
    autoPlayAfter: 0,
    onEnded: () => (index < sounds.length - 1 ? setIndex(index + 1) : onDone()),
    onFailed,
  })

  return (
    <section className='bg-mint flex flex-col items-center gap-6 rounded-3xl px-5 py-14 text-center sm:py-18'>
      <VoiceBars />
      <h1 className='text-2xl font-bold sm:text-3xl'>Giám khảo đang nói</h1>
      <p className='text-leaf max-w-[40ch] text-base sm:text-lg'>
        {description}
      </p>
      {action}
    </section>
  )
}
