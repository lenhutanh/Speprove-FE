'use client'

import { useDefaultVoiceQuery } from '@/features/voice/voice.query'
import { useAuth } from '@/hooks'
import { useAppPreference } from '@/store'
import { useEffect } from 'react'

export default function VoiceSync() {
  const { isAuthenticated, user } = useAuth()
  const { voiceId, setVoiceId } = useAppPreference()

  const { data: defaultVoiceData } = useDefaultVoiceQuery(
    Boolean(isAuthenticated && !voiceId && !user?.selectedVoiceId),
  )

  useEffect(() => {
    if (isAuthenticated && user?.selectedVoiceId) {
      if (voiceId !== user.selectedVoiceId) {
        setVoiceId(user.selectedVoiceId)
      }
      return
    }

    if (!voiceId && defaultVoiceData?.data?.id) {
      setVoiceId(defaultVoiceData.data.id)
    }
  }, [isAuthenticated, user, voiceId, defaultVoiceData, setVoiceId])

  return null
}
