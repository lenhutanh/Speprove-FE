import { describe, expect, it } from 'vitest'
import { pickIpa } from './vocabulary.util'

const both = { ipaUs: '/us/', ipaUk: '/uk/' }

describe('pickIpa', () => {
  it('[AC30] follows the voice and falls back to the sound there is', () => {
    expect(pickIpa(both, 'en-US')).toEqual({ accent: 'US', text: '/us/' })
    expect(pickIpa(both, 'en-GB')).toEqual({ accent: 'UK', text: '/uk/' })
    expect(pickIpa(both, 'en-AU')).toEqual({ accent: 'UK', text: '/uk/' })
    expect(pickIpa(both)).toEqual({ accent: 'US', text: '/us/' })
    expect(pickIpa({ ipaUk: '/uk/' }, 'en-US')?.accent).toBe('UK')
    expect(pickIpa({}, 'en-GB')).toBeUndefined()
  })
})
