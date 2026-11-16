import { voiceRoomApiRequest } from '@/api-requests'
import {
  CreateVoiceRoomPayload,
  GetVoiceRoomsQuery,
  JoinVoiceRoomPayload,
  PinQuestionPayload,
  UpdateVoiceRoomPayload,
} from '@/types'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

export const VOICE_ROOM_QUERY_KEYS = {
  all: ['voice-rooms'] as const,
  lists: () => [...VOICE_ROOM_QUERY_KEYS.all, 'list'] as const,
  list: (filters?: GetVoiceRoomsQuery) =>
    [...VOICE_ROOM_QUERY_KEYS.lists(), filters] as const,
  details: () => [...VOICE_ROOM_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...VOICE_ROOM_QUERY_KEYS.details(), id] as const,
}

export const useGetVoiceRoomsQuery = (query?: GetVoiceRoomsQuery) => {
  return useQuery({
    queryKey: VOICE_ROOM_QUERY_KEYS.list(query),
    queryFn: () => voiceRoomApiRequest.getActiveRooms(query),
    staleTime: 5000,
    placeholderData: keepPreviousData,
  })
}

export const useGetVoiceRoomByIdQuery = (id: string, enabled = true) => {
  return useQuery({
    queryKey: VOICE_ROOM_QUERY_KEYS.detail(id),
    queryFn: () => voiceRoomApiRequest.getRoomById(id),
    enabled: !!id && enabled,
  })
}

export const useCreateVoiceRoomMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateVoiceRoomPayload) =>
      voiceRoomApiRequest.createRoom(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.lists(),
      })
    },
  })
}

export const useUpdateVoiceRoomMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateVoiceRoomPayload
    }) => voiceRoomApiRequest.updateRoom(id, payload),
    onSuccess: (res, variables) => {
      if (res?.data) {
        queryClient.setQueryData(
          VOICE_ROOM_QUERY_KEYS.detail(variables.id),
          (old: any) => {
            if (!old) return res
            return {
              ...old,
              data: {
                ...old.data,
                ...res.data,
              },
            }
          },
        )
      }
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.detail(variables.id),
      })
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.lists(),
      })
    },
  })
}

export const useCloseVoiceRoomMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => voiceRoomApiRequest.closeRoom(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.lists(),
      })
    },
  })
}

export const useJoinVoiceRoomMutation = () => {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload?: JoinVoiceRoomPayload
    }) => voiceRoomApiRequest.joinRoom(id, payload),
  })
}

export const useLeaveVoiceRoomMutation = () => {
  return useMutation({
    mutationFn: (id: string) => voiceRoomApiRequest.leaveRoom(id),
  })
}

export const usePinQuestionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: PinQuestionPayload
    }) => voiceRoomApiRequest.pinQuestion(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.detail(variables.id),
      })
    },
  })
}

export const useUnpinQuestionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => voiceRoomApiRequest.unpinQuestion(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.detail(id),
      })
    },
  })
}

export const useTransferHostMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: { targetUserId: string }
    }) => voiceRoomApiRequest.transferHost(id, payload),
    onSuccess: (res, variables) => {
      if (res?.data) {
        queryClient.setQueryData(
          VOICE_ROOM_QUERY_KEYS.detail(variables.id),
          (old: any) => ({ ...old, data: res.data }),
        )
      }
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.detail(variables.id),
      })
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.lists(),
      })
    },
  })
}

export const useMuteParticipantMutation = () => {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: { targetUserId: string }
    }) => voiceRoomApiRequest.muteParticipant(id, payload),
  })
}

export const useUnmuteParticipantMutation = () => {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: { targetUserId: string }
    }) => voiceRoomApiRequest.unmuteParticipant(id, payload),
  })
}

export const useKickParticipantMutation = () => {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: { targetUserId: string }
    }) => voiceRoomApiRequest.kickParticipant(id, payload),
  })
}
