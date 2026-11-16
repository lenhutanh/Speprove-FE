import { apiConfig } from '@/constants'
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
import { http } from '@/utils'

const voiceRoomApiRequest = {
  getActiveRooms: (query?: GetVoiceRoomsQuery) =>
    http.get<ApiResponse<VoiceRoomItem[]>>(apiConfig.voiceRoom.getActiveRooms, {
      params: query,
    }),

  getRoomById: (id: string) =>
    http.get<ApiResponse<VoiceRoomItem>>(apiConfig.voiceRoom.getRoomById, {
      pathParams: { id },
    }),

  createRoom: (body: CreateVoiceRoomPayload) =>
    http.post<ApiResponse<{ room: VoiceRoomItem }>>(
      apiConfig.voiceRoom.createRoom,
      {
        body,
      },
    ),

  updateRoom: (id: string, body: UpdateVoiceRoomPayload) =>
    http.patch<ApiResponse<VoiceRoomItem>>(apiConfig.voiceRoom.updateRoom, {
      pathParams: { id },
      body,
    }),

  closeRoom: (id: string) =>
    http.delete<ApiResponse<null>>(apiConfig.voiceRoom.closeRoom, {
      pathParams: { id },
    }),

  joinRoom: (id: string, body?: JoinVoiceRoomPayload) =>
    http.post<ApiResponse<JoinVoiceRoomResponse>>(
      apiConfig.voiceRoom.joinRoom,
      {
        pathParams: { id },
        body: body || {},
      },
    ),

  leaveRoom: (id: string) =>
    http.post<ApiResponse<null>>(apiConfig.voiceRoom.leaveRoom, {
      pathParams: { id },
      body: {},
    }),

  pinQuestion: (id: string, body: PinQuestionPayload) =>
    http.put<ApiResponse<PinnedQuestion>>(apiConfig.voiceRoom.pinQuestion, {
      pathParams: { id },
      body,
    }),

  unpinQuestion: (id: string) =>
    http.delete<ApiResponse<null>>(apiConfig.voiceRoom.unpinQuestion, {
      pathParams: { id },
    }),

  transferHost: (id: string, body: TransferHostPayload) =>
    http.post<ApiResponse<VoiceRoomItem>>(apiConfig.voiceRoom.transferHost, {
      pathParams: { id },
      body,
    }),

  muteParticipant: (id: string, body: ParticipantActionPayload) =>
    http.post<ApiResponse<null>>(apiConfig.voiceRoom.muteParticipant, {
      pathParams: { id },
      body,
    }),

  unmuteParticipant: (id: string, body: ParticipantActionPayload) =>
    http.post<ApiResponse<null>>(apiConfig.voiceRoom.unmuteParticipant, {
      pathParams: { id },
      body,
    }),

  kickParticipant: (id: string, body: ParticipantActionPayload) =>
    http.post<ApiResponse<null>>(apiConfig.voiceRoom.kickParticipant, {
      pathParams: { id },
      body,
    }),
}

export default voiceRoomApiRequest
