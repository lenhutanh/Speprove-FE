import { beforeEach, describe, expect, it } from 'vitest'
import { useAppLoadingStore } from './use-app-loading-store'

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
