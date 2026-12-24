import { ResultMessage } from '@/components/shared/result-message'
import { WorkspaceBar } from '@/components/shared/workspace-bar'
import { Button } from '@/components/ui/button'
import { ErrorCodes } from '@/constants'
import { Link } from '@/i18n/navigation'
import { isApiError } from '@/lib/api-error'
import route from '@/routes'
import { DoorClosed, Link2Off, UserX, Users, WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'

const MESSAGES = {
  full: {
    icon: <Users />,
    title: 'Phòng vừa đủ người',
    description: 'Bạn chờ có người ra, hoặc vào một phòng khác đang mở.',
    action: 'Xem phòng khác',
  },
  closed: {
    icon: <DoorClosed />,
    title: 'Phòng này đã kết thúc',
    description:
      'Chủ phòng đã đóng phòng. Vẫn còn nhiều phòng khác để vào nói.',
    action: 'Xem phòng khác',
  },
  removed: {
    icon: <UserX />,
    title: 'Bạn đã được mời ra khỏi phòng',
    description:
      'Chủ phòng đã mời bạn ra, nên bạn không vào lại phòng này được.',
    action: 'Xem phòng khác',
  },
  oldLink: {
    icon: <Link2Off />,
    title: 'Link mời này hết tác dụng',
    description:
      'Chủ phòng đã đổi link mới. Bạn nhờ người mời gửi lại link nhé.',
    action: 'Xem các phòng đang mở',
  },
  privateRoom: {
    icon: <Link2Off />,
    title: 'Phòng này chỉ vào bằng link mời',
    description: 'Bạn nhờ chủ phòng gửi link mời nhé.',
    action: 'Xem các phòng đang mở',
  },
  elsewhere: {
    icon: <Users />,
    title: 'Bạn đã vào phòng này ở nơi khác',
    description:
      'Phòng đang mở ở một tab hoặc một máy khác của bạn. Mỗi lần chỉ vào được từ một nơi.',
    action: 'Xem phòng khác',
  },
  lost: {
    icon: <WifiOff />,
    title: 'Chưa vào được phòng',
    description: 'Có thể mạng đang chậm. Bạn thử lại giúp mình.',
    action: 'Xem phòng khác',
  },
} as const

export type RoomMessageKind = keyof typeof MESSAGES

export function messageForError(
  error: unknown,
  hasInviteCode: boolean,
): RoomMessageKind {
  if (!isApiError(error)) return 'lost'
  switch (error.errorCode) {
    case ErrorCodes.VOICE_ROOM_FULL:
      return 'full'
    case ErrorCodes.VOICE_ROOM_REMOVED:
      return 'removed'
    case ErrorCodes.VOICE_ROOM_INVITE_INVALID:
      return hasInviteCode ? 'oldLink' : 'privateRoom'
    case ErrorCodes.NOT_FOUND:
      return 'closed'
    default:
      return 'lost'
  }
}

/** The bar of the room, for every state in which there is no room to show. */
export function RoomFrame({ children }: { children: ReactNode }) {
  return (
    <div className='flex min-h-svh flex-col'>
      <WorkspaceBar backHref={route.voiceRooms} backLabel='Danh sách phòng' />
      <main className='flex flex-1 items-center justify-center p-4'>
        {children}
      </main>
    </div>
  )
}

interface RoomMessageProps {
  kind: RoomMessageKind
  /** Only for the messages that another try can solve */
  onRetry?: () => void
}

export function RoomMessage({ kind, onRetry }: RoomMessageProps) {
  const { icon, title, description, action } = MESSAGES[kind]
  const canRetry = onRetry && ['full', 'lost', 'elsewhere'].includes(kind)

  return (
    <RoomFrame>
      <ResultMessage
        icon={icon}
        tone='warning'
        title={title}
        description={description}
        actions={
          <>
            {canRetry && (
              <Button size='xl' onClick={onRetry}>
                {kind === 'elsewhere' ? 'Chuyển về đây' : 'Thử lại'}
              </Button>
            )}
            <Button
              asChild
              size='xl'
              variant={canRetry ? 'outline' : 'default'}
            >
              <Link href={route.voiceRooms}>{action}</Link>
            </Button>
          </>
        }
      />
    </RoomFrame>
  )
}
