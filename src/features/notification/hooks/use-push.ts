import {
  getPushState,
  registerDevice,
  unregisterDevice,
} from '@/features/notification/push.client'
import { useAppPreference } from '@/store'
import { useState } from 'react'

/** Messages of this browser that also come while the site is closed. */
export function usePush() {
  const { isPushOff, setPushOff } = useAppPreference()
  const [permission, setPermission] = useState(getPushState)

  const turnOn = async () => {
    setPermission(await Notification.requestPermission())
    setPushOff(false)
    await registerDevice()
  }

  const turnOff = async () => {
    setPushOff(true)
    await unregisterDevice()
  }

  return {
    permission,
    isOn: permission === 'granted' && !isPushOff,
    turnOn,
    turnOff,
  }
}
