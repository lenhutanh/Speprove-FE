import {
  buildTask,
  mockActivePath,
  mockPaceOptions,
} from '@/testing/fixtures/learning-path'
import { describe, expect, it } from 'vitest'
import {
  costLeft,
  dayInSentence,
  dayLabel,
  describeTask,
  givenName,
  nextTask,
  studyTime,
  suggestTarget,
  taskHref,
} from './learning-path.util'

const THURSDAY = new Date(2026, 11, 24, 21, 30)

describe('learning path texts', () => {
  it.each([
    ['2026-12-24', 'Hôm nay'],
    ['2026-12-21', 'Thứ Hai'],
    ['2026-12-27', 'Chủ nhật'],
    ['2026-12-28', 'Thứ Hai tới'],
    ['2027-01-03', 'Chủ nhật tới'],
    ['2027-01-04', '04/01'],
    ['2026-12-20', '20/12'],
  ])('calls %s "%s" on Thursday 2026-12-24', (iso, label) => {
    expect(dayLabel(iso, THURSDAY)).toBe(label)
  })

  it('writes a day after other words in small letters', () => {
    expect(dayInSentence('2026-12-25', THURSDAY)).toBe('thứ Sáu')
  })

  it.each([
    ['Nguyễn Văn An', 'An'],
    [' An ', 'An'],
    [undefined, ''],
  ])('greets %s as "%s"', (fullName, name) => {
    expect(givenName(fullName)).toBe(name)
  })

  it.each([
    [null, 6.5],
    [1, 4],
    [5, 6],
    [8.5, 9],
  ])('[AC3] suggests for band %s the target %s', (band, target) => {
    expect(suggestTarget(band)).toBe(target)
  })

  it('[AC21] names a repeat after the task it repeats and the focus of the week', () => {
    const session = mockActivePath.session!
    expect(describeTask(session.tasks[3], session, 'fluency')).toEqual({
      name: 'Nói lại câu 3, ít ngắt quãng hơn',
      detail: 'So sánh ngay với lần nói đầu',
    })
  })
})

describe('taskHref', () => {
  it('opens the question with the way back to the path', () => {
    expect(taskHref(buildTask())).toBe(
      '/forecast/quy-4-2026/practice/fq-cue?from=learning-path&task=task-1',
    )
  })

  it('opens the word tab for a vocabulary task', () => {
    expect(taskHref(buildTask({ type: 'VOCAB' }))).toContain('tab=vocabulary')
  })

  it('opens the mock test of the part', () => {
    const task = buildTask({
      type: 'MOCK',
      question: null,
      mockType: 'mock_p2',
    })
    expect(taskHref(task)).toBe('/mock-test?type=mock_p2')
  })

  it('has no page for a question that left the forecast', () => {
    const question = { ...buildTask().question!, forecastQuestionId: null }
    expect(taskHref(buildTask({ question }))).toBeNull()
  })
})

describe('nextTask', () => {
  const session = mockActivePath.session!
  const [cueCard, words, answer, redo] = session.tasks
  const withTasks = (...tasks: typeof session.tasks) => ({ ...session, tasks })

  it('skips an answer that is being scored, so nobody pays for it twice', () => {
    expect(
      nextTask(withTasks({ ...cueCard, scoring: true }, words, answer, redo)),
    ).toBe(words)
  })

  it('[AC31] keeps a repeat closed until the first answer has its score', () => {
    expect(nextTask(withTasks({ ...answer, scoring: true }, redo))).toBe(
      undefined,
    )
    expect(nextTask(withTasks({ ...answer, done: true }, redo))).toBe(redo)
  })
})

describe('what credits are good for', () => {
  const [, normal] = mockPaceOptions

  it('counts only the tasks that still have to be paid', () => {
    const session = mockActivePath.session!
    const [first, ...rest] = session.tasks

    expect(costLeft(session)).toBe(40)
    expect(
      costLeft({ ...session, tasks: [{ ...first, scoring: true }, ...rest] }),
    ).toBe(20)
  })

  it.each([
    [330, 'khoảng 3 tuần học 3 buổi, mỗi buổi 30 phút'],
    [70, 'khoảng 2 buổi, mỗi buổi 30 phút'],
    [20, null],
  ])('says how long %i credits last', (points, text) => {
    expect(studyTime(points, 3, normal)).toBe(text)
  })
})
