import { Checkbox } from '@/components/ui/checkbox'
import type { usePush } from '@/features/notification/hooks/use-push'

export function PushSetting({
  permission,
  isOn,
  turnOn,
  turnOff,
}: ReturnType<typeof usePush>) {
  if (permission === 'unsupported') return null

  const isBlocked = permission === 'denied'

  return (
    <div className='border-t pt-4'>
      <label className='flex min-h-11 items-center gap-3'>
        <Checkbox
          checked={isOn}
          disabled={isBlocked}
          onCheckedChange={(checked) => void (checked ? turnOn() : turnOff())}
          className='size-5.5'
        />
        Báo cả khi mình không mở trang
      </label>
      {isBlocked && (
        <p className='text-muted-foreground text-[15px]'>
          Trình duyệt đang chặn thông báo của trang này. Bạn cho phép lại trong
          cài đặt của trình duyệt nhé.
        </p>
      )}
    </div>
  )
}
