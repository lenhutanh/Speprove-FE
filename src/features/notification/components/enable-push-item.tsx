import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { usePush } from '@/features/notification/hooks/use-push'
import { BellRing } from 'lucide-react'
import { useTranslations } from 'next-intl'

export default function EnablePushItem() {
  const t = useTranslations('notification')
  const { permission, turnOn } = usePush()

  if (permission !== 'default') return null

  return (
    <DropdownMenuItem
      onSelect={(event) => {
        event.preventDefault()
        void turnOn()
      }}
      className='cursor-pointer'
    >
      <BellRing />
      {t('enable_push')}
    </DropdownMenuItem>
  )
}
