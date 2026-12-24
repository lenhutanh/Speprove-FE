import { apiClient } from '@/lib/api-client'
import type { ApiResponse } from '@/types'
import type {
  CreateRoomBody,
  Introduction,
  JoinedRoom,
  PinnedQuestion,
  UpdateRoomBody,
  VoiceRoom,
  VoiceRoomListQuery,
} from './voice-room.type'

const ROOM = '/v1/voice-room/:id'

const voiceRoomApi = {
  getList: (params?: VoiceRoomListQuery) =>
    apiClient.get<ApiResponse<VoiceRoom[]>>('/v1/voice-room', { params }),
  getDetails: (id: string) =>
    apiClient.get<ApiResponse<VoiceRoom>>(ROOM, { pathParams: { id } }),
  create: (body: CreateRoomBody) =>
    apiClient.post<ApiResponse<{ room: VoiceRoom }>>('/v1/voice-room', body),
  update: (id: string, body: UpdateRoomBody) =>
    apiClient.patch<ApiResponse<VoiceRoom>>(ROOM, body, { pathParams: { id } }),
  close: (id: string) =>
    apiClient.delete<ApiResponse<null>>(ROOM, { pathParams: { id } }),
  join: (id: string, inviteCode?: string) =>
    apiClient.post<ApiResponse<JoinedRoom>>(
      `${ROOM}/join`,
      { inviteCode },
      { pathParams: { id } },
    ),
  getIntroduction: (id: string, userId: string) =>
    apiClient.get<ApiResponse<Introduction>>(`${ROOM}/participants/:userId`, {
      pathParams: { id, userId },
    }),
  leave: (id: string) =>
    apiClient.post<ApiResponse<null>>(
      `${ROOM}/leave`,
      {},
      { pathParams: { id } },
    ),
  renewInviteCode: (id: string) =>
    apiClient.post<ApiResponse<{ inviteCode: string }>>(
      `${ROOM}/invite-code`,
      {},
      { pathParams: { id } },
    ),
  pinQuestion: (id: string, questionId: string) =>
    apiClient.put<ApiResponse<PinnedQuestion>>(
      `${ROOM}/pin-question`,
      { questionId },
      { pathParams: { id } },
    ),
  unpinQuestion: (id: string) =>
    apiClient.delete<ApiResponse<null>>(`${ROOM}/pin-question`, {
      pathParams: { id },
    }),
  transferHost: (id: string, targetUserId: string) =>
    apiClient.post<ApiResponse<VoiceRoom>>(
      `${ROOM}/transfer-host`,
      { targetUserId },
      { pathParams: { id } },
    ),
  setSpeaking: (id: string, targetUserId: string, canSpeak: boolean) =>
    apiClient.post<ApiResponse<null>>(
      `${ROOM}/${canSpeak ? 'unmute' : 'mute'}-participant`,
      { targetUserId },
      { pathParams: { id } },
    ),
  remove: (id: string, targetUserId: string) =>
    apiClient.post<ApiResponse<null>>(
      `${ROOM}/kick-participant`,
      { targetUserId },
      { pathParams: { id } },
    ),
}

export default voiceRoomApi
