import {
  BAND_STEP,
  CRITERIA,
  type Criterion,
} from '@/features/learning-path/learning-path.constants'
import type {
  HistorySession,
  PathTask,
  ProgressWeek,
} from '@/features/learning-path/learning-path.type'

type WeekValue = { number: number; value: number }

/** The first and the last week that have a figure; null when no week has one. */
export function trendOf(
  weeks: ProgressWeek[],
  pick: (week: ProgressWeek) => number | null | undefined,
): { first: WeekValue; last: WeekValue; gain: number } | null {
  const values = weeks.flatMap((week) => {
    const value = pick(week)
    return value == null ? [] : [{ number: week.number, value }]
  })
  const [first] = values
  const last = values.at(-1)
  if (!first || !last) return null
  return { first, last, gain: Number((last.value - first.value).toFixed(1)) }
}

const GAINS: Record<Criterion, string> = {
  fluency: 'Bạn nói trôi chảy hơn',
  lexical: 'Từ vựng của bạn tăng',
  grammar: 'Ngữ pháp của bạn tăng',
  pronunciation: 'Phát âm của bạn tăng',
}

/** The headline of the page: the criterion that grew most, or how to get one. */
export function progressSummary(weeks: ProgressWeek[]): {
  title: string
  lead: string
} {
  const trends = CRITERIA.flatMap((criterion) => {
    const trend = trendOf(weeks, (week) => week.criteria?.[criterion])
    return trend && trend.first.number < trend.last.number
      ? [{ criterion, ...trend }]
      : []
  })
  const [best] = trends.toSorted((a, b) => b.gain - a.gain)
  if (!best) {
    return {
      title: 'Tiến bộ của bạn',
      lead: 'Khi có điểm của hai tuần, bạn sẽ thấy mình tiến bộ ra sao.',
    }
  }
  const { criterion, first, last, gain } = best
  if (gain <= 0) {
    return {
      title: 'Tiến bộ của bạn',
      lead: `Điểm tuần ${last.number} chưa cao hơn tuần ${first.number}. Luyện đều thêm vài tuần để thấy rõ hơn.`,
    }
  }
  return {
    title: `${GAINS[criterion]} ${gain.toFixed(1)} band sau ${last.number - first.number + 1} tuần`,
    lead: `Từ ${first.value.toFixed(1)} ở tuần ${first.number} lên ${last.value.toFixed(1)} ở tuần ${last.number}.`,
  }
}

/** One scale for all charts, in half bands around the figures. */
export function bandScale(values: number[]): [low: number, high: number] {
  return [
    Math.floor(Math.min(...values) / BAND_STEP) * BAND_STEP - BAND_STEP,
    Math.ceil(Math.max(...values) / BAND_STEP) * BAND_STEP + BAND_STEP,
  ]
}

export function bestTask({ tasks }: HistorySession): PathTask | undefined {
  return tasks
    .filter((task) => task.result)
    .toSorted((a, b) => b.result!.overall - a.result!.overall)
    .at(0)
}
