import {
  clearVoiceRoomToken,
  getVoiceRoomToken,
  setVoiceRoomToken,
} from '@/lib/voice-room-token'
import { describe, expect, it } from 'vitest'

describe('voice-room-token in-memory store', () => {
  it('stores, reads, and clears voice room token in memory', () => {
    const roomId = 'room-test-1'
    expect(getVoiceRoomToken(roomId)).toBeNull()

    setVoiceRoomToken(roomId, {
      token: 'lk-token-123',
      serverUrl: 'wss://livekit.example.com',
    })

    expect(getVoiceRoomToken(roomId)).toEqual({
      token: 'lk-token-123',
      serverUrl: 'wss://livekit.example.com',
    })

    clearVoiceRoomToken(roomId)
    expect(getVoiceRoomToken(roomId)).toBeNull()
  })
})
