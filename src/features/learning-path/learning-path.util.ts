import { practiceHref } from '@/features/forecast/forecast.util'
import {
  BAND_STEP,
  CRITERION_NAMES,
  CRITERION_TIPS,
  FOUNDATION_BELOW,
  FROM_PATH,
  MILESTONE_STATE,
  TARGET_BAND,
  TASK_TYPE,
  WEEKDAYS,
  type Criterion,
  type SessionKind,
} from '@/features/learning-path/learning-path.constants'
import type {
  LearningPath,
  PaceOption,
  PathMilestone,
  PathQuestion,
  PathSession,
  PathStep,
  PathTask,
  ReviewItem,
  StageFocus,
} from '@/features/learning-path/learning-path.type'
import { parseIsoDate, toIsoDate } from '@/utils'
import { addDays, format, isSameDay, startOfDay } from 'date-fns'

export function bandRange(from: number, to: number): number[] {
  return Array.from(
    { length: Math.round((to - from) / BAND_STEP) + 1 },
    (_, index) => from + index * BAND_STEP,
  )
}

/** One band above the current one, or the usual target when it is unknown. */
export function suggestTarget(speakingBand: number | null): number {
  if (speakingBand === null) return TARGET_BAND.DEFAULT
  return Math.min(TARGET_BAND.MAX, Math.max(TARGET_BAND.MIN, speakingBand + 1))
}

const MS_PER_DAY = 86_400_000
const SUNDAY = 7

const weekdayOf = (date: Date) => WEEKDAYS[(date.getDay() || SUNDAY) - 1].label

export function weekdayName(iso: string): string {
  const day = parseIsoDate(iso)
  return day ? weekdayOf(day) : ''
}

const inSentence = (label: string) =>
  label.charAt(0).toLowerCase() + label.slice(1)

/** "Hôm nay", a weekday of this week, "Thứ Hai tới" for next week, else the date. */
export function dayLabel(iso: string, now = new Date()): string {
  const day = parseIsoDate(iso)
  if (!day) return ''
  const today = startOfDay(now)
  if (isSameDay(day, today)) return 'Hôm nay'

  const daysToSunday = SUNDAY - (today.getDay() || SUNDAY)
  const distance = Math.round((day.getTime() - today.getTime()) / MS_PER_DAY)
  if (distance <= daysToSunday - SUNDAY) return format(day, 'dd/MM')
  if (distance <= daysToSunday) return weekdayOf(day)
  if (distance <= daysToSunday + SUNDAY) return `${weekdayOf(day)} tới`
  return format(day, 'dd/MM')
}

/** The server compares only with an exam that is still to come. */
export function comingExam(
  examDate: string | null,
  now = new Date(),
): string | undefined {
  return examDate && examDate >= toIsoDate(now) ? examDate : undefined
}

/** The same label after other words: "Buổi 3, thứ Sáu". */
export function dayInSentence(iso: string, now?: Date): string {
  return inSentence(dayLabel(iso, now))
}

/** "thứ Năm", of a day or of one some days after it. */
export function weekdayInSentence(iso: string, daysLater = 0): string {
  const day = parseIsoDate(iso)
  return day ? inSentence(weekdayOf(addDays(day, daysLater))) : ''
}

/** The name to greet a person with: the last word of a Vietnamese full name. */
export function givenName(fullName: string | undefined): string {
  return fullName?.trim().split(/\s+/).at(-1) ?? ''
}

const REDO_AIMS: Record<Criterion, string> = {
  fluency: 'ít ngắt quãng hơn',
  lexical: 'dùng từ phong phú hơn',
  grammar: 'đúng ngữ pháp hơn',
  pronunciation: 'phát âm rõ hơn',
}

export function currentMilestone(
  path: LearningPath | undefined,
): PathMilestone | undefined {
  return path?.journey?.milestones.find(
    ({ state }) => state === MILESTONE_STATE.CURRENT,
  )
}

/** What is still to pay before the session is finished. */
export function costLeft({ tasks }: PathSession): number {
  return tasks
    .filter((task) => !task.done && !task.scoring)
    .reduce((sum, task) => sum + task.points, 0)
}

/** How long credits last: "khoảng 3 tuần học 3 buổi, mỗi buổi 30 phút". Null for less than one session. */
export function studyTime(
  points: number,
  sessionsPerWeek: number,
  { minutes, byDays }: PaceOption,
): string | null {
  const weekly = byDays[sessionsPerWeek]?.credits
  if (!weekly) return null

  const weeks = Math.floor(points / weekly)
  const sessions = Math.floor((points * sessionsPerWeek) / weekly)
  if (sessions === 0) return null
  return weeks > 0
    ? `khoảng ${weeks} tuần học ${sessionsPerWeek} buổi, mỗi buổi ${minutes} phút`
    : `khoảng ${sessions} buổi, mỗi buổi ${minutes} phút`
}

/** What this stage works on, in one sentence (AC25). */
export function stageFocus(
  focus: StageFocus,
  band: number | undefined,
  stage = 'Chặng này',
): string {
  const work =
    focus.part !== null
      ? `tập trung Part ${focus.part}`
      : band !== undefined && band < FOUNDATION_BELOW
        ? 'xây nền với Part 1'
        : 'luyện đều cả ba phần'
  const attention = focus.criterion
    ? `, chú ý ${CRITERION_NAMES[focus.criterion]}`
    : ''
  return `${stage} ${work}${attention}.`
}

/** "Chặng 2, đang tới mốc 5.5" */
export function stageTitle(
  { number }: PathStep,
  nextBand: number | undefined,
): string {
  return nextBand === undefined
    ? `Chặng ${number}`
    : `Chặng ${number}, đang tới mốc ${nextBand.toFixed(1)}`
}

const KIND_NAMES: Partial<Record<SessionKind, string>> = {
  REVIEW: 'Buổi ôn',
  MINI_TEST: 'Mini test',
}

/** "Buổi 3", or the name of a review or Mini test. */
export function sessionName({
  kind,
  number,
  order,
}: Pick<PathSession, 'kind' | 'number' | 'order'>): string {
  return KIND_NAMES[kind] ?? `Buổi ${number ?? order}`
}

export function improveText({ improve }: ReviewItem): string | null {
  return improve && (improve.text ?? CRITERION_TIPS[improve.criterion])
}

/** The practice page of a question, with the way back to the path. */
export function questionHref(
  { forecastSlug, forecastQuestionId }: PathQuestion,
  taskId?: string,
): string | null {
  if (!forecastSlug || !forecastQuestionId) return null
  const query = new URLSearchParams({
    from: FROM_PATH,
    ...(taskId && { task: taskId }),
  })
  return `${practiceHref(forecastSlug, forecastQuestionId)}?${query}`
}

export function describeTask(
  task: PathTask,
  session: PathSession,
  focus: Criterion | undefined,
): { name: string; detail: string } {
  const isCueCard = task.part === 2
  const question = `Part ${task.part}: ${task.question?.content ?? ''}`

  switch (task.type) {
    case TASK_TYPE.ANSWER:
      return {
        name: isCueCard ? 'Trả lời cue card' : 'Trả lời câu hỏi',
        detail: question,
      }
    case TASK_TYPE.REVIEW:
      return { name: 'Luyện lại', detail: question }
    case TASK_TYPE.REDO: {
      const first = session.tasks.findIndex(
        (item) =>
          item.type === TASK_TYPE.ANSWER &&
          item.question?.id === task.question?.id,
      )
      const again = first < 0 ? 'Nói lại' : `Nói lại câu ${first + 1}`
      return {
        name: focus ? `${again}, ${REDO_AIMS[focus]}` : again,
        detail: first < 0 ? question : 'So sánh ngay với lần nói đầu',
      }
    }
    case TASK_TYPE.VOCAB:
      return {
        name: `Ôn từ vựng của ${isCueCard ? 'cue card' : 'câu hỏi'}`,
        detail: `${task.wordCount} từ, có phát âm và ví dụ`,
      }
    case TASK_TYPE.MOCK:
      return {
        name: `Thi thử Part ${task.part}`,
        detail: 'Trả lời liền một phần như trong phòng thi',
      }
  }
}

/** The first question that can still be answered. */
export function nextTask({ tasks }: PathSession): PathTask | undefined {
  return tasks.find(
    (task) => !task.done && !task.scoring && taskHref(task) !== null,
  )
}

/** Looks in the open session, then in the finished ones of the stage. */
export function findSession(
  path: LearningPath | undefined,
  taskId: string | null,
): PathSession | undefined {
  if (!path) return undefined
  const sessions = [
    path.session,
    ...(path.step?.stops ?? []).map((stop) => stop.session),
  ]
  return (
    sessions.find((session) =>
      session?.tasks.some((task) => task.id === taskId),
    ) ?? undefined
  )
}

/** Null when the question has left the forecast. */
export function taskHref({ id, question }: PathTask): string | null {
  return question && questionHref(question, id)
}

export function distanceToGoal(band: number, target: number): string {
  const distance = target - band
  return distance > 0
    ? `Còn ${distance.toFixed(1)} band nữa là tới mục tiêu ${target.toFixed(1)}`
    : `Bạn đang ở mức mục tiêu ${target.toFixed(1)} rồi`
}
