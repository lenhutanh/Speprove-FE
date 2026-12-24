'use client'

import { NEWS_TYPE } from '@/features/learning-path/learning-path.constants'
import type { PathNews as News } from '@/features/learning-path/learning-path.type'
import { accountKeys } from '@/queries'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { toast } from 'sonner'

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

/** Tells the newest reward once per device. */
export default function PathNews({ news }: { news: News[] }) {
  const queryClient = useQueryClient()

  useEffect(() => {
    const seen = readSeen()
    const [latest] = news
      .filter((item) => !seen.includes(item.key))
      .toSorted((a, b) => b.at.localeCompare(a.at))
    if (!latest) return

    writeSeen(news.map((item) => item.key))
    void queryClient.invalidateQueries({ queryKey: accountKeys.profile() })
    if (latest.type === NEWS_TYPE.STEP_DONE) {
      toast.success(
        `Bạn đi hết một chặng rồi, tặng bạn ${latest.points} credit`,
      )
    }
  }, [news, queryClient])

  return null
}
