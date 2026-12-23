export const STATS_DAYS = [7, 30, 90] as const

export type StatsDays = (typeof STATS_DAYS)[number]

export const DEFAULT_STATS_DAYS: StatsDays = 30

export const STATS_KEEP_MS = 10 * 60 * 1000
