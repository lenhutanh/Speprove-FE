import { describe, expect, it } from 'vitest'
import { pickIpa, splitAround } from './vocabulary.util'

const both = { ipaUs: '/us/', ipaUk: '/uk/' }

describe('pickIpa', () => {
  it('[AC30] follows the voice and falls back to the sound there is', () => {
    expect(pickIpa(both, 'en-US')).toEqual({ accent: 'Mỹ', text: '/us/' })
    expect(pickIpa(both, 'en-GB')).toEqual({ accent: 'Anh', text: '/uk/' })
    expect(pickIpa(both, 'en-AU')).toEqual({ accent: 'Anh', text: '/uk/' })
    expect(pickIpa(both)).toEqual({ accent: 'Mỹ', text: '/us/' })
    expect(pickIpa({ ipaUk: '/uk/' }, 'en-US')?.accent).toBe('Anh')
    expect(pickIpa({}, 'en-GB')).toBeUndefined()
  })
})

describe('splitAround', () => {
  it('keeps the letters of the sentence, whatever the case of the word', () => {
    expect(splitAround('Vivid colours help.', 'vivid')).toEqual({
      before: '',
      match: 'Vivid',
      after: ' colours help.',
    })
  })

  it('leaves a sentence alone that uses another form of the word', () => {
    expect(splitAround('She went home.', 'go')).toEqual({
      before: 'She went home.',
      match: '',
      after: '',
    })
  })
})
