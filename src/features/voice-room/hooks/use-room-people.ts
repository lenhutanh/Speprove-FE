import { useParticipants } from '@livekit/components-react'
import { readProfile, type RoomPerson } from '../voice-room.util'

/** Everyone in the room, this person first. */
export function useRoomPeople(hostId: string): RoomPerson[] {
  return useParticipants().map((participant) => {
    const { avatar, isDeafened } = readProfile(participant.metadata)

    return {
      id: participant.identity,
      name: participant.name || 'Thành viên',
      avatar,
      isHost: participant.identity === hostId,
      isMe: participant.isLocal,
      isMuted: !participant.isMicrophoneEnabled,
      isSpeaking: participant.isSpeaking,
      isDeafened: Boolean(isDeafened),
      maySpeak: participant.permissions?.canPublish !== false,
    }
  })
}
