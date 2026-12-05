import { apiClient } from '@/lib/api-client'
import {
  ApiResponse,
  CreateVoiceRoomPayload,
  GetVoiceRoomsQuery,
  JoinVoiceRoomPayload,
  JoinVoiceRoomResponse,
  ParticipantActionPayload,
  PinQuestionPayload,
  PinnedQuestion,
  TransferHostPayload,
  UpdateVoiceRoomPayload,
  VoiceRoomItem,
} from '@/types'

const voiceRoomApiRequest = {
  getActiveRooms: (query?: GetVoiceRoomsQuery) =>
    apiClient.get<ApiResponse<VoiceRoomItem[]>>('/v1/voice-room', {
      params: query,
    }),

  getRoomById: (id: string) =>
    apiClient.get<ApiResponse<VoiceRoomItem>>('/v1/voice-room/:id', {
      pathParams: { id },
    }),

  createRoom: (body: CreateVoiceRoomPayload) =>
    apiClient.post<ApiResponse<{ room: VoiceRoomItem }>>(
      '/v1/voice-room',
      body,
    ),

  updateRoom: (id: string, body: UpdateVoiceRoomPayload) =>
    apiClient.patch<ApiResponse<VoiceRoomItem>>('/v1/voice-room/:id', body, {
      pathParams: { id },
    }),

  closeRoom: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/voice-room/:id', {
      pathParams: { id },
    }),

  joinRoom: (id: string, body?: JoinVoiceRoomPayload) =>
    apiClient.post<ApiResponse<JoinVoiceRoomResponse>>(
      '/v1/voice-room/:id/join',
      body || {},
      { pathParams: { id } },
    ),

  leaveRoom: (id: string) =>
    apiClient.post<ApiResponse<null>>(
      '/v1/voice-room/:id/leave',
      {},
      { pathParams: { id } },
    ),

  pinQuestion: (id: string, body: PinQuestionPayload) =>
    apiClient.put<ApiResponse<PinnedQuestion>>(
      '/v1/voice-room/:id/pin-question',
      body,
      { pathParams: { id } },
    ),

  unpinQuestion: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/voice-room/:id/pin-question', {
      pathParams: { id },
    }),

  transferHost: (id: string, body: TransferHostPayload) =>
    apiClient.post<ApiResponse<VoiceRoomItem>>(
      '/v1/voice-room/:id/transfer-host',
      body,
      { pathParams: { id } },
    ),

  muteParticipant: (id: string, body: ParticipantActionPayload) =>
    apiClient.post<ApiResponse<null>>(
      '/v1/voice-room/:id/mute-participant',
      body,
      { pathParams: { id } },
    ),

  unmuteParticipant: (id: string, body: ParticipantActionPayload) =>
    apiClient.post<ApiResponse<null>>(
      '/v1/voice-room/:id/unmute-participant',
      body,
      { pathParams: { id } },
    ),

  kickParticipant: (id: string, body: ParticipantActionPayload) =>
    apiClient.post<ApiResponse<null>>(
      '/v1/voice-room/:id/kick-participant',
      body,
      { pathParams: { id } },
    ),
}

export default voiceRoomApiRequest
