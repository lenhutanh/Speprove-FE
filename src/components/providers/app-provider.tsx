'use client'

import { FullPageLoading } from '@/components/shared/loading'
import { useAuth } from '@/hooks'
import { useDefaultVoiceQuery } from '@/queries'
import { useAppLoadingStore, useAppPreference } from '@/store'
import { useEffect } from 'react'

export default function AppProvider({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { isAuthenticated, user } = useAuth()
  const { loading: appLoading } = useAppLoadingStore()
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

  return (
    <>
      {children}
      <FullPageLoading show={appLoading} />
    </>
  )
}
