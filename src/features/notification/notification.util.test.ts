import { mockNotification } from '@/testing/fixtures/notification'
import { describe, expect, it } from 'vitest'
import { getNotificationPath } from './notification.util'

const pathOf = (fields: Partial<typeof mockNotification>) =>
  getNotificationPath({ ...mockNotification, ...fields })

describe('[AC6] getNotificationPath', () => {
  it.each([
    ['payment_succeeded', '/account?tab=credit-log'],
    ['assessment_failed_refunded', '/account?tab=credit-log'],
    ['mock_test_completed', '/mock-test/m1/result'],
    ['level_test_failed', '/mock-test/m1/result'],
    ['path_reminder', '/learning-path'],
    ['payment_overdue', '/admin/payments?search=SP17'],
    ['payment_underpaid', '/admin/payments?search=SP17'],
    ['scoring_failing', '/admin'],
    ['forecast_missing', '/admin/forecasts'],
  ])('%s opens %s', (type, path) => {
    expect(pathOf({ type, refId: 'm1', refCode: 'SP17' })).toBe(path)
  })

  it('leads nowhere for a type it does not know', () => {
    expect(pathOf({ type: 'system_announcement' })).toBeUndefined()
  })
})
