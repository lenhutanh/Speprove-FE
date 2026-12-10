export const accountKeys = {
  all: ['account'] as const,
  profile: () => ['profile'] as const,
}

export const paymentKeys = {
  all: ['payment'] as const,
  detail: (id: string) => ['payment', id] as const,
}

export const creditPackageKeys = {
  all: ['credit-package'] as const,
  list: () => ['credit-package', 'list'] as const,
}

export const creditLogKeys = {
  all: ['credit-log-list'] as const,
  list: (params?: unknown) => ['credit-log-list', params] as const,
}

export const forecastKeys = {
  all: ['forecast'] as const,
  list: (params?: unknown) => ['forecast-list', params] as const,
  detail: (id: string) => ['forecast', id] as const,
}

export const attemptKeys = {
  all: ['attempt-list'] as const,
  list: (params?: unknown) => ['attempt-list', params] as const,
  detail: (id: string) => ['attempt', id] as const,
}

export const speakingSessionKeys = {
  all: ['speaking-session'] as const,
  list: (params?: unknown) => ['speaking-session-list', params] as const,
  detail: (id: string) => ['speaking-session', id] as const,
}

export const voiceRoomKeys = {
  all: ['voice-room'] as const,
  list: (params?: unknown) => ['voice-room-list', params] as const,
  detail: (id: string) => ['voice-room', id] as const,
}

export const voiceKeys = {
  all: ['voice'] as const,
  default: () => ['voice', 'default'] as const,
  list: () => ['voice', 'list'] as const,
}

export const vocabSuggestionKeys = {
  all: ['vocabulary-suggestion'] as const,
  list: (params?: unknown) => ['vocabulary-suggestion', params] as const,
}

export const notificationKeys = {
  all: ['notification'] as const,
  list: (params?: unknown) => ['notification', 'list', params] as const,
  unreadCount: () => ['notification', 'unread-count'] as const,
}
