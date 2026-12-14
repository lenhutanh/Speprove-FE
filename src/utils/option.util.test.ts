import { describe, expect, it } from 'vitest'
import { getOptionLabel } from './option.util'

describe('getOptionLabel', () => {
  const arrayOptions = [
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Inactive', value: 'INACTIVE' },
  ] as const

  const recordOptions = {
    PLACE: { label: 'Place', value: 'PLACE' },
    PERSON: { label: 'Person', value: 'PERSON' },
  } as const

  it('finds label from array or record options', () => {
    expect(getOptionLabel(arrayOptions, 'ACTIVE')).toBe('Active')
    expect(getOptionLabel(recordOptions, 'PLACE')).toBe('Place')
  })

  it('returns empty string for nullish/empty and falls back to raw value when unknown', () => {
    expect(getOptionLabel(arrayOptions, undefined)).toBe('')
    expect(getOptionLabel(arrayOptions, null)).toBe('')
    expect(getOptionLabel(arrayOptions, '')).toBe('')
    expect(getOptionLabel(recordOptions, 'OTHER')).toBe('OTHER')
  })
})
