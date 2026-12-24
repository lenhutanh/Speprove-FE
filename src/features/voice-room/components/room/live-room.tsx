import { WorkspaceBar } from '@/components/shared/workspace-bar'
import { Button } from '@/components/ui/button'
import route from '@/routes'
import { useAppPreference } from '@/store'
import type { UserResType } from '@/types'
import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react'
import { ConnectionError, DisconnectReason } from 'livekit-client'
import { Link2, Settings } from 'lucide-react'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { useLeaveRoom } from '../../hooks/use-leave-room'
import { useRoomChat } from '../../hooks/use-room-chat'
import { useRoomEvents } from '../../hooks/use-room-events'
import { VOICE_ROOM_POLICY } from '../../voice-room.constants'
import { usePinQuestionMutation } from '../../voice-room.query'
import type { JoinedRoom, VoiceRoom } from '../../voice-room.type'
import { inviteLink } from '../../voice-room.util'
import { ControlBar } from './control-bar'
import { InviteDialog } from './invite-dialog'
import { LeaveDialog } from './leave-dialog'
import type { RoomMessageKind } from './room-message'
import { SettingsDialog } from './settings-dialog'
import { SidePanel } from './side-panel'
import { Stage } from './stage'

interface LiveRoomProps {
  room: VoiceRoom
  entry: JoinedRoom
  user: UserResType
  onEnd: (kind: RoomMessageKind) => void
}

type OpenDialog = 'invite' | 'settings' | 'leave'

const END_OF: Partial<Record<DisconnectReason, RoomMessageKind>> = {
  [DisconnectReason.PARTICIPANT_REMOVED]: 'removed',
  [DisconnectReason.ROOM_DELETED]: 'closed',
  [DisconnectReason.DUPLICATE_IDENTITY]: 'elsewhere',
}

export function LiveRoom({ room, entry, user, onEnd }: LiveRoomProps) {
  const { deviceId, speakerId, volume } = useAppPreference()
  const [options] = useState(() => ({
    audioCaptureDefaults: { deviceId: deviceId ?? undefined },
    audioOutput: { deviceId: speakerId ?? undefined },
  }))
  const isHost = room.host.id === user.id
  const hostOnlySpeaks = room.speakingPolicy === VOICE_ROOM_POLICY.HOST_ONLY
  const [startsWithMicrophone] = useState(isHost || !hostOnlySpeaks)
  const [isDeafened, setIsDeafened] = useState(false)
  const [dialog, setDialog] = useState<OpenDialog>()
  const exit = useLeaveRoom(room.id)
  const pin = usePinQuestionMutation(room.id)

  const chat = useRoomChat(room.id, user)
  useRoomEvents(room.id, {
    onMessage: chat.receive,
    onPersonJoined: ({ id, name }) => {
      if (id !== user.id) chat.addNotice(`${name} đã vào phòng`)
    },
    onPinned: ({ questionId }) => {
      if (questionId === pin.variables) {
        chat.addNotice('Bạn đã ghim câu hỏi mới')
      } else {
        chat.addNotice('Phòng có câu hỏi mới')
        toast.info('Phòng có câu hỏi mới')
      }
    },
    onHostChanged: ({ id, name }) =>
      toast.info(
        id === user.id ? 'Bạn là chủ phòng mới' : `${name} là chủ phòng mới`,
      ),
    onSpeakingChanged: (userId, maySpeak) => {
      if (userId !== user.id) return
      if (maySpeak) toast.success('Chủ phòng đã cho bạn nói lại')
      else toast.warning('Chủ phòng đã tắt micro của bạn')
    },
    onRemoved: (userId) => {
      if (userId === user.id) onEnd('removed')
    },
    onClosed: () => {
      if (!exit.isLeaving) onEnd('closed')
    },
  })

  // LiveKit connects again whenever this function changes
  const onConnectError = useCallback(
    (error: Error) => {
      if (error instanceof ConnectionError) onEnd('lost')
    },
    [onEnd],
  )

  const link = inviteLink(room, window.location.origin)
  const closeDialog = () => setDialog(undefined)

  return (
    <LiveKitRoom
      token={entry.token}
      serverUrl={entry.serverUrl}
      options={options}
      audio={startsWithMicrophone}
      onError={onConnectError}
      onMediaDeviceFailure={() =>
        toast.error(
          'Chưa mở được micro. Bạn kiểm tra quyền micro của trình duyệt nhé.',
        )
      }
      onDisconnected={(reason) => {
        if (exit.isLeaving || reason === DisconnectReason.CLIENT_INITIATED)
          return
        onEnd((reason !== undefined && END_OF[reason]) || 'lost')
      }}
      className='flex min-h-svh flex-col lg:h-svh'
    >
      <RoomAudioRenderer muted={isDeafened} volume={volume} />
      <WorkspaceBar
        backHref={route.voiceRooms}
        backLabel='Danh sách phòng'
        onBack={(event) => {
          event.preventDefault()
          setDialog('leave')
        }}
        action={
          <div className='flex gap-1'>
            {link && (
              <Button
                variant='soft'
                size='touch'
                onClick={() => setDialog('invite')}
                className='px-3 text-[15px]'
              >
                <Link2 />
                <span className='max-sm:sr-only'>Mời bạn</span>
              </Button>
            )}
            {isHost && (
              <Button
                variant='ghost'
                size='icon-touch'
                aria-label='Cài đặt phòng'
                onClick={() => setDialog('settings')}
              >
                <Settings />
              </Button>
            )}
          </div>
        }
      >
        <h1 className='line-clamp-2 text-center font-bold wrap-anywhere'>
          {room.title}
        </h1>
      </WorkspaceBar>

      <main className='mx-auto grid w-full max-w-310 flex-1 gap-4 p-4 lg:min-h-0 lg:grid-cols-[3fr_2fr] lg:gap-6 lg:py-6'>
        <Stage
          room={room}
          isHost={isHost}
          onInvite={link ? () => setDialog('invite') : undefined}
        />
        <SidePanel
          room={room}
          canPin={isHost || room.questionPinPolicy === VOICE_ROOM_POLICY.ALL}
          pin={pin}
          userId={user.id}
          chat={chat}
        />
      </main>

      <ControlBar
        isListenOnly={!isHost && hostOnlySpeaks}
        isDeafened={isDeafened}
        onDeafenedChange={setIsDeafened}
        onLeave={() => setDialog('leave')}
      />

      {link && dialog === 'invite' && (
        <InviteDialog room={room} link={link} onClose={closeDialog} />
      )}
      {dialog === 'settings' && (
        <SettingsDialog room={room} onClose={closeDialog} />
      )}
      <LeaveDialog
        hostId={room.host.id}
        isHost={isHost}
        exit={exit}
        open={dialog === 'leave'}
        onClose={closeDialog}
      />
    </LiveKitRoom>
  )
}
