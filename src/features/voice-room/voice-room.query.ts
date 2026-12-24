import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import voiceRoomApi from './voice-room.api'
import type {
  CreateRoomBody,
  UpdateRoomBody,
  VoiceRoomListQuery,
} from './voice-room.type'

export const voiceRoomKeys = {
  lists: () => ['voice-room', 'list'] as const,
  list: (params?: VoiceRoomListQuery) =>
    [...voiceRoomKeys.lists(), params] as const,
  detail: (id: string) => ['voice-room', 'detail', id] as const,
  entry: (id: string, inviteCode?: string) =>
    ['voice-room', 'entry', id, inviteCode] as const,
  introduction: (id: string, userId: string) =>
    ['voice-room', 'introduction', id, userId] as const,
}

const LIST_STALE_TIME_MS = 5_000

export const useVoiceRoomsQuery = (params?: VoiceRoomListQuery) =>
  useQuery({
    queryKey: voiceRoomKeys.list(params),
    queryFn: () => voiceRoomApi.getList(params),
    staleTime: LIST_STALE_TIME_MS,
    placeholderData: keepPreviousData,
  })

export const useVoiceRoomQuery = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: voiceRoomKeys.detail(id),
    queryFn: () => voiceRoomApi.getDetails(id),
    enabled,
  })

/** Enters the room once. Joining twice is harmless, so trying again is a refetch. */
export const useRoomEntryQuery = (
  id: string,
  { inviteCode, enabled }: { inviteCode?: string; enabled: boolean },
) =>
  useQuery({
    queryKey: voiceRoomKeys.entry(id, inviteCode),
    queryFn: () => voiceRoomApi.join(id, inviteCode),
    enabled,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

export const useIntroductionQuery = (id: string, userId: string) =>
  useQuery({
    queryKey: voiceRoomKeys.introduction(id, userId),
    queryFn: () => voiceRoomApi.getIntroduction(id, userId),
  })

export const useCreateRoomMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateRoomBody) => voiceRoomApi.create(body),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: voiceRoomKeys.lists() }),
  })
}

/** A change made to one room, after which its details are read again. */
const useRoomMutation = <TInput, TResult>(
  id: string,
  mutationFn: (input: TInput) => Promise<TResult>,
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: voiceRoomKeys.detail(id) }),
  })
}

export const useUpdateRoomMutation = (id: string) =>
  useRoomMutation(id, (body: UpdateRoomBody) => voiceRoomApi.update(id, body))

export const useRenewInviteCodeMutation = (id: string) =>
  useRoomMutation(id, () => voiceRoomApi.renewInviteCode(id))

/** Pins a question for the whole room, or takes the pin away with `null`. */
export const usePinQuestionMutation = (id: string) =>
  useRoomMutation(id, async (questionId: string | null) => {
    if (questionId) await voiceRoomApi.pinQuestion(id, questionId)
    else await voiceRoomApi.unpinQuestion(id)
  })

export const useTransferHostMutation = (id: string) =>
  useRoomMutation(id, (userId: string) => voiceRoomApi.transferHost(id, userId))

export const useSetSpeakingMutation = (id: string) =>
  useMutation({
    mutationFn: ({ userId, canSpeak }: { userId: string; canSpeak: boolean }) =>
      voiceRoomApi.setSpeaking(id, userId, canSpeak),
  })

export const useRemoveFromRoomMutation = (id: string) =>
  useMutation({
    mutationFn: (userId: string) => voiceRoomApi.remove(id, userId),
  })

export const useLeaveRoomMutation = (id: string) =>
  useMutation({ mutationFn: () => voiceRoomApi.leave(id) })

export const useCloseRoomMutation = (id: string) =>
  useMutation({ mutationFn: () => voiceRoomApi.close(id) })

export type PinQuestion = ReturnType<typeof usePinQuestionMutation>
