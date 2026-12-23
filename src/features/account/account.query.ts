import {
  accountApi,
  groupAdminApi,
  permissionAdminApi,
  permissionGroupAdminApi,
} from '@/features/account/account.api'
import type {
  AccountListQuery,
  SetAccountGroupPayload,
  SetAccountStatusPayload,
  UpdateProfileType,
} from '@/features/account/account.type'
import type { GroupPayload } from '@/features/account/group.type'
import type {
  PermissionGroupPayload,
  PermissionPayload,
} from '@/features/account/permission.type'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

export const adminAccountKeys = {
  all: ['account', 'admin'] as const,
  list: (query?: AccountListQuery) =>
    [...adminAccountKeys.all, 'list', query] as const,
  detail: (id: string) => [...adminAccountKeys.all, 'detail', id] as const,
}

export const groupKeys = {
  list: () => ['group', 'list'] as const,
}

export const permissionKeys = {
  list: () => ['permission', 'list'] as const,
}

export const permissionGroupKeys = {
  list: () => ['permission-group', 'list'] as const,
}

export const useUpdateProfileMutation = () => {
  return useMutation({
    mutationKey: ['update-profile'],
    mutationFn: (body: UpdateProfileType) => accountApi.updateProfile(body),
  })
}

export const useAdminAccountListQuery = (query?: AccountListQuery) => {
  return useQuery({
    queryKey: adminAccountKeys.list(query),
    queryFn: () => accountApi.getList(query),
    placeholderData: keepPreviousData,
  })
}

export const useAdminAccountQuery = (id: string) => {
  return useQuery({
    queryKey: adminAccountKeys.detail(id),
    queryFn: () => accountApi.getById(id),
  })
}

export const useSetAccountStatusMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: SetAccountStatusPayload }) =>
      accountApi.setStatus(id, body),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: adminAccountKeys.all }),
  })
}

export const useSetAccountGroupMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: SetAccountGroupPayload }) =>
      accountApi.setGroup(id, body),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: adminAccountKeys.all }),
        queryClient.invalidateQueries({ queryKey: groupKeys.list() }),
      ]),
  })
}

export const useAdminGroupListQuery = (enabled = true) => {
  return useQuery({
    queryKey: groupKeys.list(),
    queryFn: () => groupAdminApi.getList(),
    enabled,
  })
}

export const useCreateGroupMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: GroupPayload) => groupAdminApi.create(body),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: groupKeys.list() }),
  })
}

export const useUpdateGroupMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: GroupPayload }) =>
      groupAdminApi.update(id, body),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: groupKeys.list() }),
  })
}

export const useDeleteGroupMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => groupAdminApi.remove(id),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: groupKeys.list() }),
  })
}

export const useAdminPermissionListQuery = (enabled = true) => {
  return useQuery({
    queryKey: permissionKeys.list(),
    queryFn: () => permissionAdminApi.getList(),
    enabled,
  })
}

export const useAdminPermissionGroupListQuery = () => {
  return useQuery({
    queryKey: permissionGroupKeys.list(),
    queryFn: () => permissionGroupAdminApi.getList(),
  })
}

const useInvalidatePermissions = () => {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: permissionGroupKeys.list() }),
      queryClient.invalidateQueries({ queryKey: permissionKeys.list() }),
      queryClient.invalidateQueries({ queryKey: groupKeys.list() }),
    ])
}

export const useCreatePermissionGroupMutation = () => {
  const invalidate = useInvalidatePermissions()

  return useMutation({
    mutationFn: (body: PermissionGroupPayload) =>
      permissionGroupAdminApi.create(body),
    onSettled: invalidate,
  })
}

export const useUpdatePermissionGroupMutation = () => {
  const invalidate = useInvalidatePermissions()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PermissionGroupPayload }) =>
      permissionGroupAdminApi.update(id, body),
    onSettled: invalidate,
  })
}

export const useDeletePermissionGroupMutation = () => {
  const invalidate = useInvalidatePermissions()

  return useMutation({
    mutationFn: (id: string) => permissionGroupAdminApi.remove(id),
    onSettled: invalidate,
  })
}

export const useCreatePermissionMutation = () => {
  const invalidate = useInvalidatePermissions()

  return useMutation({
    mutationFn: (body: PermissionPayload) => permissionAdminApi.create(body),
    onSettled: invalidate,
  })
}

export const useUpdatePermissionMutation = () => {
  const invalidate = useInvalidatePermissions()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: PermissionPayload }) =>
      permissionAdminApi.update(id, body),
    onSettled: invalidate,
  })
}

export const useDeletePermissionMutation = () => {
  const invalidate = useInvalidatePermissions()

  return useMutation({
    mutationFn: (id: string) => permissionAdminApi.remove(id),
    onSettled: invalidate,
  })
}
