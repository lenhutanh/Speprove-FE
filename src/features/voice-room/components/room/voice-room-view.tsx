'use client'

import { Spinner } from '@/components/ui/spinner'
import { useRequiredUser } from '@/hooks'
import { useParams, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { INVITE_PARAM } from '../../voice-room.constants'
import { useRoomEntryQuery, useVoiceRoomQuery } from '../../voice-room.query'
import { LiveRoom } from './live-room'
import {
  messageForError,
  RoomFrame,
  RoomMessage,
  type RoomMessageKind,
} from './room-message'

export default function VoiceRoomView() {
  const { roomId } = useParams<{ roomId: string }>()
  const inviteCode = useSearchParams().get(INVITE_PARAM) ?? undefined
  const user = useRequiredUser()
  const [ending, setEnding] = useState<RoomMessageKind>()

  const entry = useRoomEntryQuery(roomId, {
    inviteCode,
    enabled: Boolean(user) && !ending,
  })
  const details = useVoiceRoomQuery(roomId, entry.isSuccess)
  const error = entry.error ?? (details.data ? null : details.error)

  const enterAgain = () => {
    setEnding(undefined)
    void entry.refetch()
  }

  if (ending) return <RoomMessage kind={ending} onRetry={enterAgain} />
  if (error) {
    return (
      <RoomMessage
        kind={messageForError(error, Boolean(inviteCode))}
        onRetry={() => void (entry.error ? entry : details).refetch()}
      />
    )
  }
  if (!user || !entry.data || !details.data) {
    return (
      <RoomFrame>
        <div
          role='status'
          className='flex flex-col items-center gap-4 text-lg font-semibold'
        >
          <Spinner aria-hidden className='text-primary-ink size-8' />
          Đang vào phòng
        </div>
      </RoomFrame>
    )
  }

  return (
    <LiveRoom
      key={entry.data.data.token}
      room={details.data.data}
      entry={entry.data.data}
      user={user}
      onEnd={setEnding}
    />
  )
}
