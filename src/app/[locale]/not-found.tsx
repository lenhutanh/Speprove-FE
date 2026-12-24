'use client'

import { RoadClosed } from '@/components/shared/road-closed'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'

export default function LocaleNotFound() {
  const { isAuthenticated } = useAuth()

  return (
    <RoadClosed
      title='Đường này chưa mở'
      description='Trang bạn tìm không còn ở đây, hoặc địa chỉ bị gõ nhầm.'
      action={
        <Button asChild size='xl'>
          <Link href={isAuthenticated ? route.learningPath : route.home}>
            {isAuthenticated ? 'Về lộ trình của mình' : 'Về trang chủ'}
          </Link>
        </Button>
      }
    />
  )
}
