import type {
  LearningPath,
  PaceOption,
  PathSession,
  PathTask,
  ReviewItem,
} from '@/features/learning-path/learning-path.type'

export const mockPaceOptions: PaceOption[] = [
  {
    pace: 'LIGHT',
    minutes: 15,
    byDays: {
      3: {
        credits: 50,
        weeks: 20,
        totalWeeks: 63,
        fits: true,
        reachableBand: null,
      },
    },
  },
  {
    pace: 'NORMAL',
    minutes: 30,
    byDays: {
      3: {
        credits: 100,
        weeks: 10,
        totalWeeks: 34,
        fits: true,
        reachableBand: null,
      },
    },
  },
  {
    pace: 'FAST',
    minutes: 45,
    byDays: {
      3: {
        credits: 150,
        weeks: 7,
        totalWeeks: 23,
        fits: true,
        reachableBand: null,
      },
    },
  },
]

const CUE_CARD_QUESTION = {
  id: 'q-cue',
  unitId: 'unit-1',
  forecastQuestionId: 'fq-cue',
  forecastSlug: 'quy-4-2026',
  content: 'Describe a quiet place you like to visit',
}

const PART_3_QUESTION = {
  ...CUE_CARD_QUESTION,
  id: 'q-part-3',
  forecastQuestionId: 'fq-part-3',
  content: 'Why do people look for quiet places?',
}

export const buildReviewItem = (
  id: string,
  fields: Partial<ReviewItem> = {},
): ReviewItem => ({
  question: { ...PART_3_QUESTION, id, forecastQuestionId: `fq-${id}` },
  part: 3,
  band: 4.5,
  attemptId: `attempt-${id}`,
  improve: { criterion: 'grammar', text: null },
  spokenAt: '2026-12-20T03:20:00.000Z',
  ...fields,
})

export function buildTask(overrides: Partial<PathTask> = {}): PathTask {
  return {
    id: 'task-1',
    type: 'ANSWER',
    part: 2,
    points: 20,
    done: false,
    scoring: false,
    wordCount: 0,
    question: CUE_CARD_QUESTION,
    unitName: null,
    mockType: null,
    attemptId: null,
    mockTestId: null,
    result: null,
    first: null,
    ...overrides,
  }
}

const SCORES = {
  overall: 5,
  fluency: 4.5,
  lexical: 5.5,
  grammar: 5,
  pronunciation: 5,
}

/** A learner at 5.0 aiming for 6.5, in the third session of the first step. */
export const mockActivePath: LearningPath = {
  stage: 'ACTIVE',
  goal: {
    targetBand: 6.5,
    examDate: '2027-09-12',
    studyDays: [1, 3, 5],
    pace: 'NORMAL',
  },
  level: {
    overall: 5,
    source: 'PLACEMENT',
    from: 5,
    to: 5.5,
    criteria: { fluency: 4.5, lexical: 5.5, grammar: 5, pronunciation: 5.5 },
    measured: 5,
    practice: null,
    stageScore: null,
  },
  levelHint: null,
  starter: null,
  test: null,
  session: {
    id: 'session-3',
    kind: 'PART_2',
    number: 3,
    order: 3,
    date: '2026-12-25',
    minutes: 30,
    points: 40,
    test: null,
    tasks: [
      buildTask(),
      buildTask({
        id: 'task-2',
        part: 3,
        points: 10,
        question: PART_3_QUESTION,
      }),
      buildTask({
        id: 'task-3',
        part: 3,
        points: 10,
        question: {
          ...PART_3_QUESTION,
          id: 'q-part-3b',
          forecastQuestionId: 'fq-part-3b',
          content: 'Are cities too noisy today?',
        },
      }),
    ],
  },
  week: {
    startDate: '2026-12-21',
    endDate: '2026-12-27',
    sessionsDone: 2,
    sessionsPlanned: 3,
    focus: { criterion: 'fluency', part: 3 },
    days: [
      { date: '2026-12-21', kind: 'PART_1', state: 'DONE' },
      { date: '2026-12-23', kind: 'PART_3', state: 'DONE' },
      { date: '2026-12-25', kind: 'PART_2', state: 'NEXT' },
    ],
  },
  step: {
    number: 1,
    sessionsDone: 2,
    sessionsPlanned: 6,
    themes: [
      { id: 'theme-1', name: 'Nhà ở và nơi chốn' },
      { id: 'theme-2', name: 'Công việc và học tập' },
    ],
    focus: { criterion: 'fluency', part: 3 },
    rewards: { sessions: 10, test: 10 },
    lastTestId: null,
    stops: [
      {
        number: 1,
        kind: 'PART_1',
        state: 'DONE',
        date: null,
        session: {
          id: 'session-1',
          kind: 'PART_1',
          number: 1,
          order: 1,
          date: '2026-12-21',
          minutes: 30,
          points: 30,
          test: null,
          tasks: [
            buildTask({
              id: 'done-1',
              part: 1,
              points: 5,
              done: true,
              attemptId: 'attempt-1',
              result: SCORES,
            }),
            buildTask({
              id: 'done-2',
              part: 1,
              points: 5,
              done: true,
              attemptId: 'attempt-2',
              result: { ...SCORES, overall: 5.5, fluency: 5.5 },
            }),
          ],
        },
      },
      { number: 2, kind: 'PART_3', state: 'DONE', date: null, session: null },
      {
        number: 3,
        kind: 'PART_2',
        state: 'NEXT',
        date: '2026-12-25',
        session: null,
      },
      {
        number: 4,
        kind: 'PART_1',
        state: 'LATER',
        date: '2026-12-28',
        session: null,
      },
      {
        number: 5,
        kind: 'PART_3',
        state: 'LATER',
        date: '2026-12-30',
        session: null,
      },
      {
        number: 6,
        kind: 'MINI_TEST',
        state: 'LATER',
        date: '2027-01-01',
        session: null,
      },
    ],
  },
  review: [],
  encouragement: null,
  journey: {
    milestones: [
      { band: 5.5, weeks: 10, state: 'CURRENT', reward: 50, passedAt: null },
      { band: 6, weeks: 12, state: 'LATER', reward: 50, passedAt: null },
      { band: 6.5, weeks: 12, state: 'LATER', reward: 50, passedAt: null },
    ],
  },
  tight: null,
  news: [],
  reminder: { isOn: true, hour: 19 },
  balance: 100,
}

/** The first week of a learner whose level is not known yet, 3 of 5 answers done. */
export const mockStarterPath: LearningPath = {
  ...mockActivePath,
  stage: 'STARTER',
  level: null,
  journey: null,
  step: null,
  starter: {
    parts: [
      { part: 1, done: true },
      { part: 1, done: true },
      { part: 1, done: true },
      { part: 2, done: false },
      { part: 3, done: false },
    ],
  },
  test: { kind: 'placement', state: 'AVAILABLE', mockTestId: null, points: 0 },
  session: {
    ...mockActivePath.session!,
    kind: 'MIXED',
    number: null,
    points: 20,
    test: null,
    tasks: [buildTask()],
  },
}

/** A light session with two questions to repeat, one of them done already. */
export const mockReviewSession: PathSession = {
  id: 'session-review',
  kind: 'REVIEW',
  number: 4,
  order: 4,
  date: '2026-12-25',
  minutes: 15,
  points: 30,
  test: null,
  tasks: [
    buildTask({
      id: 'review-1',
      type: 'REVIEW',
      first: { attemptId: 'old-1', result: { ...SCORES, overall: 4 } },
    }),
    buildTask({
      id: 'review-2',
      type: 'REVIEW',
      part: 3,
      points: 10,
      question: PART_3_QUESTION,
      done: true,
      attemptId: 'new-2',
      result: { ...SCORES, overall: 5.5 },
      first: { attemptId: 'old-2', result: { ...SCORES, overall: 4.5 } },
    }),
  ],
}
