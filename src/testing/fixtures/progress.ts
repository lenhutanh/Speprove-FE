import type {
  HistoryWeek,
  Progress,
} from '@/features/learning-path/learning-path.type'
import { buildTask, mockActivePath } from './learning-path'

const [firstStop] = mockActivePath.step!.stops

export const mockProgress: Progress = {
  tests: [
    {
      id: 'placement-1',
      kind: 'placement',
      overall: 5,
      at: '2026-12-21T03:00:00.000Z',
    },
  ],
  recent: {
    answers: 10,
    criteria: { fluency: 5.2, lexical: 5.4, grammar: 5.1, pronunciation: 5.6 },
  },
  weeks: [
    {
      number: 1,
      startDate: '2026-12-21',
      criteria: { fluency: 4.5, lexical: 5.2, grammar: 5, pronunciation: 5.5 },
      speechRateWpm: 96.4,
      pausesPerMinute: 14.2,
    },
    {
      number: 2,
      startDate: '2026-12-28',
      criteria: null,
      speechRateWpm: null,
      pausesPerMinute: null,
    },
    {
      number: 3,
      startDate: '2027-01-04',
      criteria: { fluency: 5.3, lexical: 5.4, grammar: 5, pronunciation: 5.3 },
      speechRateWpm: 111.8,
      pausesPerMinute: 9.1,
    },
  ],
}

export const mockWeeks: HistoryWeek[] = [
  {
    id: 'week-2',
    kind: 'PATH',
    number: 2,
    startDate: '2026-12-28',
    endDate: '2027-01-03',
    band: 5.5,
    focus: { criterion: 'lexical', part: 1 },
    sessions: [
      { ...firstStop.session!, date: '2026-12-28', state: 'DONE' },
      {
        id: 'week-2-session-2',
        kind: 'MIXED',
        number: null,
        order: 2,
        date: '2026-12-30',
        minutes: 30,
        points: 40,
        state: 'STARTED',
        test: null,
        tasks: [
          buildTask({ id: 'words', type: 'VOCAB', points: 0, done: true }),
          buildTask({ id: 'cue' }),
        ],
      },
      {
        id: 'week-2-session-3',
        kind: 'PART_2',
        number: 3,
        order: 3,
        date: '2027-01-01',
        minutes: 30,
        points: 20,
        state: 'MISSED',
        test: null,
        tasks: [buildTask({ id: 'missed' })],
      },
    ],
  },
  {
    id: 'week-starter',
    kind: 'STARTER',
    number: null,
    startDate: '2026-12-21',
    endDate: '2026-12-27',
    band: null,
    focus: null,
    sessions: [{ ...firstStop.session!, date: '2026-12-21', state: 'DONE' }],
  },
]
