import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import {
  getPushState,
  registerDevice,
} from '@/features/notification/push.client'
import { BellRing } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

export default function EnablePushItem() {
  const t = useTranslations('notification')
  const [pushState, setPushState] = useState(getPushState)

  if (pushState !== 'default') return null

  const enablePush = async () => {
    const permission = await Notification.requestPermission()
    setPushState(permission)
    await registerDevice()
  }

  return (
    <DropdownMenuItem
      onSelect={(event) => {
        event.preventDefault()
        void enablePush()
      }}
      className='cursor-pointer'
    >
      <BellRing />
      {t('enable_push')}
    </DropdownMenuItem>
  )
}
