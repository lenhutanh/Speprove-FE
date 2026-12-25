import {
  buildReviewItem,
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
  improveText,
  nextTask,
  sessionName,
  stageFocus,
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

  it('[AC21] still names a repeat of an old week after the task it repeats', () => {
    const answer = buildTask()
    const redo = buildTask({ id: 'redo', type: 'REDO' })
    const session = { ...mockActivePath.session!, tasks: [answer, redo] }
    expect(describeTask(redo, session, 'fluency')).toEqual({
      name: 'Nói lại câu 1, ít ngắt quãng hơn',
      detail: 'So sánh ngay với lần nói đầu',
    })
  })

  it.each([
    ['PART_2', 3, 'Buổi 3'],
    ['MIXED', null, 'Buổi 1'],
    ['REVIEW', 4, 'Buổi ôn'],
    ['MINI_TEST', 6, 'Mini test'],
  ] as const)('calls a %s session "%s %s"', (kind, number, name) => {
    expect(sessionName({ kind, number, order: 1 })).toBe(name)
  })

  it.each([
    [
      { part: 2, criterion: 'grammar' },
      5.5,
      'Chặng này tập trung Part 2, chú ý ngữ pháp.',
    ],
    [
      { part: null, criterion: 'grammar' },
      4.5,
      'Chặng này xây nền với Part 1, chú ý ngữ pháp.',
    ],
    [{ part: null, criterion: null }, 5, 'Chặng này luyện đều cả ba phần.'],
  ] as const)(
    '[learning-path-v2 AC25] says for %o at %s: %s',
    (focus, band, text) => {
      expect(stageFocus({ ...mockActivePath.step!, focus }, band)).toBe(text)
    },
  )

  it('[learning-path-v2 AC52] shows what the examiner wrote, else a general tip', () => {
    const improve = { criterion: 'grammar' as const, text: null }
    expect(improveText(buildReviewItem('q'))).toBe('Chú ý đúng ngữ pháp hơn.')
    expect(
      improveText(
        buildReviewItem('q', { improve: { ...improve, text: 'Chia thì.' } }),
      ),
    ).toBe('Chia thì.')
    expect(improveText(buildReviewItem('q', { improve: null }))).toBeNull()
  })
})

describe('taskHref', () => {
  it('opens the question with the way back to the path', () => {
    expect(taskHref(buildTask())).toBe(
      '/forecast/quy-4-2026/practice/fq-cue?from=learning-path&task=task-1',
    )
  })

  it('has no page for a question that left the forecast', () => {
    const question = { ...buildTask().question!, forecastQuestionId: null }
    expect(taskHref(buildTask({ question }))).toBeNull()
  })
})

describe('nextTask', () => {
  const session = mockActivePath.session!
  const [cueCard, ...others] = session.tasks

  it('skips an answer that is being scored, so nobody pays for it twice', () => {
    const tasks = [{ ...cueCard, scoring: true }, ...others]
    expect(nextTask({ ...session, tasks })).toBe(others[0])
  })

  it('skips a question that left the forecast', () => {
    const question = { ...cueCard.question!, forecastSlug: null }
    const tasks = [{ ...cueCard, question }, ...others]
    expect(nextTask({ ...session, tasks })).toBe(others[0])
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
