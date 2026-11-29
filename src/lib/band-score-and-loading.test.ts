import { getBandScoreMeta } from '@/lib/band-score'
import { useAppLoadingStore } from '@/store'
import { beforeEach, describe, expect, it } from 'vitest'

describe('getBandScoreMeta', () => {
  it('treats band 0 as weak and null/undefined as unscored', () => {
    expect(getBandScoreMeta(0).level).toBe('weak')
    expect(getBandScoreMeta(0).variant).toBe('destructive')
    expect(getBandScoreMeta(null).level).toBe('unscored')
    expect(getBandScoreMeta(undefined).level).toBe('unscored')
    expect(getBandScoreMeta(7.5).level).toBe('good')
  })
})

describe('useAppLoadingStore', () => {
  beforeEach(() => {
    useAppLoadingStore.setState({ loading: false, loadingCount: 0 })
  })

  it('maintains loadingCount across concurrent setLoading and start/stop calls', () => {
    const store = useAppLoadingStore.getState()
    store.startLoading()
    store.setLoading(true)
    expect(useAppLoadingStore.getState().loadingCount).toBe(2)
    expect(useAppLoadingStore.getState().loading).toBe(true)

    store.setLoading(false)
    expect(useAppLoadingStore.getState().loadingCount).toBe(1)
    expect(useAppLoadingStore.getState().loading).toBe(true)

    store.stopLoading()
    expect(useAppLoadingStore.getState().loadingCount).toBe(0)
    expect(useAppLoadingStore.getState().loading).toBe(false)
  })
})
