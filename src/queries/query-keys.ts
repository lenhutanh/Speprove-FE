export const accountKeys = {
  all: ['account'] as const,
  profile: () => ['profile'] as const,
}

export const forecastKeys = {
  all: ['forecast'] as const,
  lists: () => ['forecast-list'] as const,
  list: (params?: unknown) => ['forecast-list', params] as const,
  detail: (id: string) => ['forecast', id] as const,
}

export const forecastTopicKeys = {
  all: ['forecast-topic'] as const,
  lists: () => ['forecast-topic-list'] as const,
  list: (params?: unknown) => ['forecast-topic-list', params] as const,
  detail: (id: string) => ['forecast-topic', id] as const,
}

export const forecastQuestionKeys = {
  all: ['forecast-question'] as const,
  lists: () => ['forecast-question-list'] as const,
  list: (params?: unknown) => ['forecast-question-list', params] as const,
  detail: (id: string) => ['forecast-question', id] as const,
}

export const voiceRoomKeys = {
  all: ['voice-room'] as const,
  list: (params?: unknown) => ['voice-room-list', params] as const,
  detail: (id: string) => ['voice-room', id] as const,
}
