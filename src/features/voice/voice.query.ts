import voiceApiRequest, { voiceAdminApi } from '@/features/voice/voice.api'
import type {
  AdminVoiceListQuery,
  CreateVoicePayload,
  SelectVoiceBodyType,
  SetVoiceStatusPayload,
  UpdateVoicePayload,
} from '@/features/voice/voice.type'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query'

function invalidateKeys(queryClient: QueryClient, keys: readonly QueryKey[]) {
  return Promise.all(
    keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  )
}

export const voiceKeys = {
  all: ['voice'] as const,
  default: () => ['voice', 'default'] as const,
  list: () => ['voice', 'list'] as const,
  sample: (id: string) => ['voice', 'sample', id] as const,
  adminAll: () => ['voice', 'admin', 'all'] as const,
  adminList: (query?: AdminVoiceListQuery) =>
    [...voiceKeys.adminAll(), query] as const,
  engineVoices: () => ['voice', 'admin', 'engine'] as const,
}

export const useDefaultVoiceQuery = (enabled = true) => {
  return useQuery({
    queryKey: voiceKeys.default(),
    queryFn: () => voiceApiRequest.getDefault(),
    enabled,
  })
}

export const useVoiceListQuery = () => {
  return useQuery({
    queryKey: voiceKeys.list(),
    queryFn: () => voiceApiRequest.getList(),
  })
}

export const useSelectVoiceMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['select-voice'],
    mutationFn: (body: SelectVoiceBodyType) =>
      voiceApiRequest.selectVoice(body),
    onError: () =>
      queryClient.invalidateQueries({ queryKey: voiceKeys.list() }),
  })
}

export const getVoiceSampleQueryOptions = (id: string) => ({
  queryKey: voiceKeys.sample(id),
  queryFn: () => voiceApiRequest.getSampleAudio(id),
  staleTime: 5 * 60_000,
})

export const useAdminVoiceListQuery = (query?: AdminVoiceListQuery) => {
  return useQuery({
    queryKey: voiceKeys.adminList(query),
    queryFn: () => voiceAdminApi.getAll(query),
    placeholderData: keepPreviousData,
  })
}

export const useEngineVoicesQuery = (enabled = true) => {
  return useQuery({
    queryKey: voiceKeys.engineVoices(),
    queryFn: () => voiceAdminApi.getEngineVoices(),
    enabled,
  })
}

export const useCreateVoiceMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreateVoicePayload) => voiceAdminApi.create(body),
    onSettled: () =>
      invalidateKeys(queryClient, [
        voiceKeys.adminAll(),
        voiceKeys.engineVoices(),
      ]),
  })
}

export const useUpdateVoiceMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateVoicePayload }) =>
      voiceAdminApi.update(id, body),
    onSuccess: (_, { id }) =>
      queryClient.removeQueries({ queryKey: voiceKeys.sample(id) }),
    onSettled: () =>
      invalidateKeys(queryClient, [voiceKeys.adminAll(), voiceKeys.list()]),
  })
}

export const useDeleteVoiceMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => voiceAdminApi.remove(id),
    onSettled: () => invalidateKeys(queryClient, [voiceKeys.adminAll()]),
  })
}

export const useSetVoiceStatusMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: SetVoiceStatusPayload }) =>
      voiceAdminApi.setStatus(id, body),
    onSettled: () =>
      invalidateKeys(queryClient, [
        voiceKeys.adminAll(),
        voiceKeys.list(),
        voiceKeys.default(),
      ]),
  })
}

export const useSetDefaultVoiceMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => voiceAdminApi.setDefault(id),
    onSettled: () =>
      invalidateKeys(queryClient, [
        voiceKeys.adminAll(),
        voiceKeys.list(),
        voiceKeys.default(),
      ]),
  })
}
