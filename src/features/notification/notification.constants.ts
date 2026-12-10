export const NOTIFICATION_DROPDOWN_LIMIT = 5
export const NOTIFICATION_PAGE_SIZE = 10
export const NOTIFICATION_BADGE_MAX = 99

export const NOTIFICATION_LIST_PATH = '/account?tab=notifications'

export const NOTIFICATION_TARGETS: Record<string, string> = {
  payment: '/account?tab=credit-log',
}

export const SERVICE_WORKER_PATH = '/firebase-messaging-sw.js'
