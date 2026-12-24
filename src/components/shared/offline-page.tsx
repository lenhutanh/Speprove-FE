import { RoadClosed } from '@/components/shared/road-closed'
import { Button } from '@/components/ui/button'

export function OfflinePage() {
  return (
    <RoadClosed
      title='Bạn đang mất mạng'
      description='Kiểm tra wifi hoặc 4G nhé. Có mạng lại thì bấm thử lại.'
      action={
        <Button size='xl' onClick={() => window.location.reload()}>
          Thử lại
        </Button>
      }
    />
  )
}
