import { describe, expect, it } from 'vitest'
import {
  FAILURE_MESSAGE_KEY,
  failureMessageKey,
  GENERIC_FAILURE_KEY,
  SCORING_FAILURE,
} from './failure.constants'

describe('failureMessageKey', () => {
  it('[AC13] has a message key for every failure code', () => {
    for (const code of Object.values(SCORING_FAILURE)) {
      expect(FAILURE_MESSAGE_KEY[code]).toBeTruthy()
    }
  })

  it('[AC13] falls back to the generic key for an unknown code', () => {
    expect(failureMessageKey('SOMETHING_NEW')).toBe(GENERIC_FAILURE_KEY)
  })
})
