import { storageKeys } from '@/constants'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type AppPreferenceStoreType = {
  voiceId: string | null
  setVoiceId: (id: string) => void
  deviceId: string | null
  setDeviceId: (id: string | null) => void
  /** Null follows the computer */
  speakerId: string | null
  setSpeakerId: (id: string | null) => void
  /** From 0 to 1 */
  volume: number
  setVolume: (volume: number) => void
  /** The browser allows push messages, but the person turned them off here */
  isPushOff: boolean
  setPushOff: (isPushOff: boolean) => void
}

export const useAppPreference = create<AppPreferenceStoreType>()(
  persist(
    (set) => ({
      voiceId: null,
      setVoiceId: (id) => set({ voiceId: id }),
      deviceId: null,
      setDeviceId: (id) => set({ deviceId: id }),
      speakerId: null,
      setSpeakerId: (id) => set({ speakerId: id }),
      volume: 1,
      setVolume: (volume) => set({ volume }),
      isPushOff: false,
      setPushOff: (isPushOff) => set({ isPushOff }),
    }),
    {
      name: storageKeys.APP_PREFERENCE,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
