import type {
  AccountListQuery,
  AdminAccount,
  SetAccountGroupPayload,
  SetAccountStatusPayload,
  UpdateProfileType,
} from '@/features/account/account.type'
import type {
  AdminGroup,
  GroupPayload,
  Permission,
} from '@/features/account/group.type'
import type {
  AdminPermissionGroup,
  PermissionGroupPayload,
  PermissionPayload,
  RemovedPermissionResult,
} from '@/features/account/permission.type'
import { apiClient } from '@/lib/api-client'
import type { UserResType } from '@/types'
import { ApiResponse } from '@/types'

export const accountApi = {
  updateProfile: (body: UpdateProfileType) =>
    apiClient.put<ApiResponse<UserResType>>('/v1/account/update-profile', body),

  getList: (query?: AccountListQuery) =>
    apiClient.get<ApiResponse<AdminAccount[]>>('/v1/account', {
      params: query,
    }),

  getById: (id: string) =>
    apiClient.get<ApiResponse<AdminAccount>>('/v1/account/:id', {
      pathParams: { id },
    }),

  setStatus: (id: string, body: SetAccountStatusPayload) =>
    apiClient.patch<ApiResponse<AdminAccount>>('/v1/account/:id/status', body, {
      pathParams: { id },
    }),

  setGroup: (id: string, body: SetAccountGroupPayload) =>
    apiClient.patch<ApiResponse<AdminAccount>>('/v1/account/:id/group', body, {
      pathParams: { id },
    }),
}

export const groupAdminApi = {
  getList: () => apiClient.get<ApiResponse<AdminGroup[]>>('/v1/group'),

  create: (body: GroupPayload) =>
    apiClient.post<ApiResponse<AdminGroup>>('/v1/group', body),

  update: (id: string, body: GroupPayload) =>
    apiClient.put<ApiResponse<AdminGroup>>('/v1/group/:id', body, {
      pathParams: { id },
    }),

  remove: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/group/:id', {
      pathParams: { id },
    }),
}

export const permissionAdminApi = {
  getList: () => apiClient.get<ApiResponse<Permission[]>>('/v1/permission'),

  create: (body: PermissionPayload) =>
    apiClient.post<ApiResponse<Permission>>('/v1/permission', body),

  update: (id: string, body: PermissionPayload) =>
    apiClient.put<ApiResponse<Permission>>('/v1/permission/:id', body, {
      pathParams: { id },
    }),

  remove: (id: string) =>
    apiClient.delete<ApiResponse<RemovedPermissionResult>>(
      '/v1/permission/:id',
      { pathParams: { id } },
    ),
}

export const permissionGroupAdminApi = {
  getList: () =>
    apiClient.get<ApiResponse<AdminPermissionGroup[]>>('/v1/permission-group'),

  create: (body: PermissionGroupPayload) =>
    apiClient.post<ApiResponse<AdminPermissionGroup>>(
      '/v1/permission-group',
      body,
    ),

  update: (id: string, body: PermissionGroupPayload) =>
    apiClient.put<ApiResponse<AdminPermissionGroup>>(
      '/v1/permission-group/:id',
      body,
      { pathParams: { id } },
    ),

  remove: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/permission-group/:id', {
      pathParams: { id },
    }),
}
