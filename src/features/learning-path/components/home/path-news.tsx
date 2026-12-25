'use client'

import { NEWS_TYPE } from '@/features/learning-path/learning-path.constants'
import type { PathNews as News } from '@/features/learning-path/learning-path.type'
import { accountKeys } from '@/queries'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import MilestonePassed from './milestone-passed'

const SEEN_KEY = 'speprove_path_news'

function readSeen(): string[] {
  try {
    const seen: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]')
    return Array.isArray(seen) ? seen : []
  } catch {
    return []
  }
}

function writeSeen(keys: string[]) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(keys))
  } catch {
    // Without storage the same news is only told again
  }
}

/** A passed milestone is told before a finished step, also when it is older. */
function pickNews(news: News[], seen: string[]) {
  const unseen = news
    .filter((item) => !seen.includes(item.key))
    .toSorted((a, b) => b.at.localeCompare(a.at))
  const milestone = unseen.find(
    (item) => item.type === NEWS_TYPE.MILESTONE_PASSED,
  )
  return { milestone, step: milestone ? undefined : unseen.at(0) }
}

interface PathNewsProps {
  news: News[]
  name: string
  /** Null when the target is reached */
  nextBand: number | null
  onNewGoal: () => void
}

/** Tells a new reward once per device. */
export default function PathNews({
  news,
  name,
  nextBand,
  onNewGoal,
}: PathNewsProps) {
  const queryClient = useQueryClient()
  const [seen, setSeen] = useState(readSeen)
  const { milestone } = pickNews(news, seen)

  useEffect(() => {
    const latest = pickNews(news, readSeen())
    if (!latest.milestone && !latest.step) return

    void queryClient.invalidateQueries({ queryKey: accountKeys.profile() })
    if (latest.step) {
      writeSeen(news.map((item) => item.key))
      toast.success(
        latest.step.points > 0
          ? `Bạn đi hết một chặng rồi, tặng bạn ${latest.step.points} credit`
          : 'Bạn đi hết một chặng rồi',
      )
    }
  }, [news, queryClient])

  if (!milestone?.passed) return null

  const close = () => {
    const keys = news.map((item) => item.key)
    writeSeen(keys)
    setSeen(keys)
  }

  return (
    <MilestonePassed
      passed={milestone.passed}
      points={milestone.points}
      name={name}
      nextBand={nextBand}
      onClose={close}
      onNewGoal={() => {
        close()
        onNewGoal()
      }}
    />
  )
}
