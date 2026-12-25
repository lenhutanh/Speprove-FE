export const NOTIFICATION_DROPDOWN_LIMIT = 5
export const NOTIFICATION_PAGE_SIZE = 10
export const NOTIFICATION_BADGE_MAX = 99

export const NOTIFICATION_LIST_PATH = '/account?tab=notifications'

const CREDIT_LOG_PATH = '/account?tab=credit-log'
const TEST_RESULT_PATH = '/mock-test/{refId}/result'
const ORDER_PATH = '/admin/payments?search={refCode}'

/** Where a click leads, by type; the service worker reads the same list. Words in braces are fields of the notification. */
export const NOTIFICATION_TARGETS: Record<string, string> = {
  payment_succeeded: CREDIT_LOG_PATH,
  assessment_failed_refunded: CREDIT_LOG_PATH,
  mock_test_completed: TEST_RESULT_PATH,
  level_test_failed: TEST_RESULT_PATH,
  path_reminder: '/learning-path',
  payment_overdue: ORDER_PATH,
  payment_underpaid: ORDER_PATH,
  scoring_failing: '/admin',
  forecast_missing: '/admin/forecasts',
}

export const SERVICE_WORKER_PATH = '/firebase-messaging-sw.js'
