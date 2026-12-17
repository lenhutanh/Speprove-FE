import { useAppPreference } from '@/store'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import VoiceSync from './voice-sync'

type MockAuth = {
  user: { id: string; selectedVoiceId?: string } | null
  isAuthenticated: boolean
  isLoading: boolean
}

let auth: MockAuth

vi.mock('@/hooks', () => ({
  useAuth: () => auth,
}))

const defaultVoice = { id: 'default-voice-id' }

function useDefaultEndpoint() {
  const requests = vi.fn()
  server.use(
    http.get('*/v1/voice/default', () => {
      requests()
      return HttpResponse.json({ success: true, data: defaultVoice })
    }),
  )
  return requests
}

function renderSync() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <VoiceSync />
    </QueryClientProvider>,
  )
}

describe('VoiceSync', () => {
  beforeEach(() => {
    useAppPreference.setState({ voiceId: null })
    auth = { user: null, isAuthenticated: false, isLoading: false }
  })

  it('gives a guest the default voice', async () => {
    useDefaultEndpoint()
    renderSync()

    await waitFor(() =>
      expect(useAppPreference.getState().voiceId).toBe(defaultVoice.id),
    )
  })

  it('does not ask for the default voice while the session is loading', async () => {
    const requests = useDefaultEndpoint()
    auth = { user: null, isAuthenticated: false, isLoading: true }
    renderSync()

    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(requests).not.toHaveBeenCalled()
    expect(useAppPreference.getState().voiceId).toBeNull()
  })

  it('gives a learner without a chosen voice the default voice', async () => {
    useDefaultEndpoint()
    auth = { user: { id: 'u1' }, isAuthenticated: true, isLoading: false }
    renderSync()

    await waitFor(() =>
      expect(useAppPreference.getState().voiceId).toBe(defaultVoice.id),
    )
  })

  it('uses the voice a learner chose and does not ask for the default', async () => {
    const requests = useDefaultEndpoint()
    auth = {
      user: { id: 'u1', selectedVoiceId: 'chosen-voice-id' },
      isAuthenticated: true,
      isLoading: false,
    }
    renderSync()

    await waitFor(() =>
      expect(useAppPreference.getState().voiceId).toBe('chosen-voice-id'),
    )
    expect(requests).not.toHaveBeenCalled()
  })

  it('keeps a stored voice and does not ask for the default', async () => {
    const requests = useDefaultEndpoint()
    useAppPreference.setState({ voiceId: 'stored-voice-id' })
    renderSync()

    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(requests).not.toHaveBeenCalled()
    expect(useAppPreference.getState().voiceId).toBe('stored-voice-id')
  })
})
