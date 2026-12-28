'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import {
  NEWS_TYPE,
  STUDY_DAYS_MIN,
} from '@/features/learning-path/learning-path.constants'
import type {
  GoalDraft,
  PathNews as News,
} from '@/features/learning-path/learning-path.type'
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

/** The question belongs to the stage that ended last; an older one is out of date. */
function pickDense(unseen: News[], news: News[]) {
  const lastStage = news.findLast((item) => item.type === NEWS_TYPE.STEP_DONE)
  return unseen.find(
    (item) =>
      item.type === NEWS_TYPE.MANY_MISSED &&
      (!lastStage || item.at >= lastStage.at),
  )
}

/** A passed milestone is told before a finished step, also when it is older. */
function pickNews(news: News[], seen: string[]) {
  const unseen = news
    .filter((item) => !seen.includes(item.key))
    .toSorted((a, b) => b.at.localeCompare(a.at))
  const milestone = unseen.find(
    (item) => item.type === NEWS_TYPE.MILESTONE_PASSED,
  )
  const step = unseen.find((item) => item.type === NEWS_TYPE.STEP_DONE)
  return {
    milestone,
    step: milestone ? undefined : step,
    dense: milestone ? undefined : pickDense(unseen, news),
  }
}

/** The question about the schedule stays until it is answered. */
const toldKeys = (news: News[], seen: string[]) =>
  news
    .filter(
      ({ key, type }) => type !== NEWS_TYPE.MANY_MISSED || seen.includes(key),
    )
    .map(({ key }) => key)

interface PathNewsProps {
  news: News[]
  name: string
  /** Null when the target is reached */
  nextBand: number | null
  studyDays: number[]
  /** Opens the goal form */
  onAdjust: (offer?: Partial<GoalDraft>) => void
}

/** Tells a new reward once per device, and asks once about a schedule with many missed sessions. */
export default function PathNews({
  news,
  name,
  nextBand,
  studyDays,
  onAdjust,
}: PathNewsProps) {
  const queryClient = useQueryClient()
  const [seen, setSeen] = useState(readSeen)
  const { milestone, dense } = pickNews(news, seen)

  useEffect(() => {
    const known = readSeen()
    const latest = pickNews(news, known)
    if (!latest.milestone && !latest.step) return

    void queryClient.invalidateQueries({ queryKey: accountKeys.profile() })
    if (latest.step) {
      writeSeen(toldKeys(news, known))
      toast.success(
        latest.step.points > 0
          ? `Bạn đi hết một chặng rồi, tặng bạn ${latest.step.points} credit`
          : 'Bạn đi hết một chặng rồi',
      )
    }
  }, [news, queryClient])

  const close = (keys: string[]) => {
    writeSeen(keys)
    setSeen(keys)
  }

  if (milestone?.passed) {
    const closeMilestone = () => close(toldKeys(news, seen))
    return (
      <MilestonePassed
        passed={milestone.passed}
        points={milestone.points}
        name={name}
        nextBand={nextBand}
        onClose={closeMilestone}
        onNewGoal={() => {
          closeMilestone()
          onAdjust()
        }}
      />
    )
  }

  if (!dense || studyDays.length <= STUDY_DAYS_MIN) return null
  const closeQuestion = () => close(news.map(({ key }) => key))
  return (
    <ConfirmDialog
      open
      onOpenChange={(isOpen) => !isOpen && closeQuestion()}
      title='Lịch học có hơi dày không?'
      description='Chặng vừa rồi có vài buổi bạn chưa kịp học. Bớt 1 ngày mỗi tuần thì dễ theo hơn. Điểm và credit giữ nguyên.'
      confirmLabel='Bớt 1 ngày'
      cancelLabel='Giữ nguyên'
      onConfirm={() => {
        closeQuestion()
        onAdjust({ studyDays: studyDays.slice(0, -1) })
      }}
    />
  )
}
