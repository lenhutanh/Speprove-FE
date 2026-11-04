import { apiConfig } from '@/constants'
import {
  ApiResponse,
  CreateVoiceRoomPayload,
  GetVoiceRoomsQuery,
  JoinVoiceRoomPayload,
  JoinVoiceRoomResponse,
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
}

export default voiceRoomApiRequest
