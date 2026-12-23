import type {
  LearningPath,
  PaceOption,
  PathTask,
} from '@/features/learning-path/learning-path.type'

export const mockPaceOptions: PaceOption[] = [
  {
    pace: 'LIGHT',
    minutes: 15,
    byDays: { 3: { credits: 50, weeks: 20, totalWeeks: 63 } },
  },
  {
    pace: 'NORMAL',
    minutes: 30,
    byDays: { 3: { credits: 100, weeks: 10, totalWeeks: 34 } },
  },
  {
    pace: 'FAST',
    minutes: 45,
    byDays: { 3: { credits: 150, weeks: 7, totalWeeks: 23 } },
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
  },
  levelHint: null,
  starter: null,
  test: null,
  session: {
    order: 3,
    date: '2026-12-25',
    minutes: 30,
    points: 40,
    tasks: [
      buildTask(),
      buildTask({ id: 'task-2', type: 'VOCAB', points: 0, wordCount: 8 }),
      buildTask({
        id: 'task-3',
        part: 3,
        points: 10,
        question: PART_3_QUESTION,
      }),
      buildTask({
        id: 'task-4',
        type: 'REDO',
        part: 3,
        points: 10,
        question: PART_3_QUESTION,
      }),
    ],
  },
  week: {
    startDate: '2026-12-21',
    endDate: '2026-12-27',
    sessionsDone: 2,
    sessionsPlanned: 3,
    focus: { criterion: 'fluency', part: 3, average: 4.5 },
    days: [
      { date: '2026-12-21', state: 'DONE' },
      { date: '2026-12-23', state: 'DONE' },
      { date: '2026-12-25', state: 'NEXT' },
    ],
  },
  step: {
    number: 1,
    sessionsDone: 2,
    sessionsPlanned: 6,
    reward: 20,
    stops: [
      {
        number: 1,
        state: 'DONE',
        date: null,
        session: {
          order: 1,
          date: '2026-12-21',
          minutes: 30,
          points: 30,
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
              type: 'REDO',
              part: 1,
              points: 5,
              done: true,
              attemptId: 'attempt-2',
              result: { ...SCORES, overall: 5.5, fluency: 5.5 },
              first: { attemptId: 'attempt-1', result: SCORES },
            }),
          ],
        },
      },
      { number: 2, state: 'DONE', date: null, session: null },
      { number: 3, state: 'NEXT', date: '2026-12-25', session: null },
      { number: 4, state: 'LATER', date: '2026-12-28', session: null },
      { number: 5, state: 'LATER', date: '2026-12-30', session: null },
      { number: 6, state: 'LATER', date: '2027-01-01', session: null },
    ],
  },
  journey: {
    milestones: [
      { band: 5.5, weeks: 10, state: 'CURRENT', reward: 50 },
      { band: 6, weeks: 12, state: 'LATER', reward: 50 },
      { band: 6.5, weeks: 12, state: 'LATER', reward: 50 },
    ],
  },
  tight: null,
  news: [],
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
  test: { kind: 'placement', state: 'AVAILABLE', mockTestId: null },
  session: { ...mockActivePath.session!, points: 20, tasks: [buildTask()] },
}
