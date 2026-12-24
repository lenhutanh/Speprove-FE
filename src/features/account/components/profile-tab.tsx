'use client'

import { useAuth } from '@/hooks'
import { useState } from 'react'
import { ChangeEmail } from './change-email'
import { ProfileForm } from './profile-form'
import { ProfileView } from './profile-view'

type Screen = 'view' | 'edit' | 'email'

export default function ProfileTab() {
  const { user } = useAuth()
  const [screen, setScreen] = useState<Screen>('view')
  const close = () => setScreen('view')

  if (!user) return null
  if (screen === 'email') return <ChangeEmail user={user} onClose={close} />
  if (screen === 'edit') {
    return (
      <ProfileForm
        user={user}
        onChangeEmail={() => setScreen('email')}
        onClose={close}
      />
    )
  }
  return <ProfileView user={user} onEdit={() => setScreen('edit')} />
}
