import type { AdminAccount } from '@/features/account/account.type'
import type { AdminGroup, Permission } from '@/features/account/group.type'
import type { AdminPermissionGroup } from '@/features/account/permission.type'

export const mockAdminGroups: AdminGroup[] = [
  {
    id: 'grp-admin',
    name: 'Admin',
    description: 'Quản trị viên hệ thống',
    isSystem: true,
    memberCount: 2,
    permissionIds: ['perm-account-list', 'perm-account-view'],
    permissions: ['ACCOUNT:LIST', 'ACCOUNT:VIEW'],
  },
  {
    id: 'grp-user',
    name: 'User',
    description: 'Người dùng',
    isSystem: true,
    memberCount: 40,
    permissionIds: [],
    permissions: [],
  },
  {
    id: 'grp-support',
    name: 'Support',
    description: 'Hỗ trợ học viên',
    isSystem: false,
    memberCount: 0,
    permissionIds: ['perm-account-list'],
    permissions: ['ACCOUNT:LIST'],
  },
  {
    id: 'grp-editor',
    name: 'Editor',
    description: '',
    isSystem: false,
    memberCount: 3,
    permissionIds: [],
    permissions: [],
  },
]

export const mockPermissions: Permission[] = [
  {
    id: 'perm-account-list',
    code: 'ACCOUNT:LIST',
    name: 'Danh sách tài khoản',
    description: 'List all accounts',
    inUse: true,
    groupCount: 1,
    group: { id: 'pg-account', name: 'Quản lý tài khoản' },
  },
  {
    id: 'perm-account-view',
    code: 'ACCOUNT:VIEW',
    name: 'Chi tiết tài khoản',
    description: 'Get a specific account',
    inUse: true,
    groupCount: 1,
    group: { id: 'pg-account', name: 'Quản lý tài khoản' },
  },
  {
    id: 'perm-topic-list',
    code: 'TOPIC:LIST',
    name: 'Danh sách chủ đề',
    description: 'List all topics',
    inUse: true,
    groupCount: 1,
    group: { id: 'pg-topic', name: 'Quản lý chủ đề' },
  },
]

const baseAccount = {
  avatarUrl: '',
  isSuperAdmin: false,
  createdAt: '2026-12-01T08:00:00.000Z',
  balance: 120,
  hasPassword: true,
}

export const mockAdminAccounts: AdminAccount[] = [
  {
    ...baseAccount,
    id: 'acc-learner',
    email: 'an@example.com',
    fullName: 'Nguyen An',
    status: 'ACTIVE',
    group: { id: 'grp-user', name: 'User', permissions: [] },
  },
  {
    ...baseAccount,
    id: 'acc-locked',
    email: 'binh@example.com',
    fullName: 'Tran Binh',
    status: 'LOCKED',
    balance: 0,
    group: { id: 'grp-user', name: 'User', permissions: [] },
  },
  {
    ...baseAccount,
    id: 'acc-root',
    email: 'root@example.com',
    fullName: 'Super Admin',
    isSuperAdmin: true,
    status: 'ACTIVE',
    group: { id: 'grp-admin', name: 'Admin', permissions: [] },
  },
  {
    ...baseAccount,
    id: 'acc-other-admin',
    email: 'pham@example.com',
    fullName: 'Pham Quan',
    status: 'ACTIVE',
    group: { id: 'grp-admin', name: 'Admin', permissions: [] },
  },
  {
    ...baseAccount,
    id: 'acc-me',
    email: 'me@example.com',
    fullName: 'Le Minh',
    status: 'ACTIVE',
    group: { id: 'grp-admin', name: 'Admin', permissions: [] },
  },
]

export const mockAccountMeta = {
  page: 1,
  limit: 12,
  total: 5,
  totalPages: 1,
  hasNext: false,
  hasPrev: false,
}

export const mockPermissionGroups: AdminPermissionGroup[] = [
  {
    id: 'pg-account',
    name: 'Quản lý tài khoản',
    permissions: [
      {
        id: 'perm-account-list',
        code: 'ACCOUNT:LIST',
        name: 'Danh sách tài khoản',
        description: 'List all accounts',
        inUse: true,
        groupCount: 1,
      },
    ],
  },
  {
    id: 'pg-report',
    name: 'Báo cáo',
    permissions: [
      {
        id: 'perm-report-view',
        code: 'REPORT:VIEW',
        name: 'Xem báo cáo',
        description: '',
        inUse: false,
        groupCount: 2,
      },
    ],
  },
  { id: 'pg-empty', name: 'Trống', permissions: [] },
]
