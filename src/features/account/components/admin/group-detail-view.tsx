'use client'

import { Form, FormInput } from '@/components/form'
import { DetailState } from '@/components/shared/detail-state'
import { ErrorState } from '@/components/shared/error-state'
import { PageHeader } from '@/components/shared/page-header'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  ADMIN_GROUP_NAME,
  getGroupLabel,
  LEARNER_GROUP_NAME,
} from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { usePermission } from '@/hooks'
import route from '@/routes'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Loader2 } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  useAdminGroupListQuery,
  useAdminPermissionListQuery,
  useUpdateGroupMutation,
} from '../../account.query'
import { GROUP_LIMITS } from '../../group.constants'
import { groupSchema, type GroupFormValues } from '../../group.schema'
import type { AdminGroup } from '../../group.type'
import { describeGroupFailure } from '../../group.util'
import { useCanHold } from '../../hooks/use-can-hold'
import { PermissionPicker } from './permission-picker'

const BACK = { href: route.adminGroups, label: 'Mọi nhóm' }
const FORM_ID = 'group-form'

export function GroupDetailView({ groupId }: { groupId: string }) {
  const { data, isLoading } = useAdminGroupListQuery()
  const group = data?.data.find(({ id }) => id === groupId)

  return group ? (
    <GroupForm group={group} />
  ) : (
    <DetailState isLoading={isLoading} noun='nhóm' back={BACK} />
  )
}

function GroupForm({ group }: { group: AdminGroup }) {
  const { can } = usePermission()
  const { canHold } = useCanHold()
  const permissionsQuery = useAdminPermissionListQuery()
  const mutation = useUpdateGroupMutation()
  const form = useForm<GroupFormValues>({
    resolver: zodResolver(groupSchema),
    values: {
      name: group.name,
      description: group.description ?? '',
      permissionIds: group.permissionIds,
    },
  })
  const { isDirty, isSubmitting } = form.formState

  const isAdminGroup = group.name === ADMIN_GROUP_NAME
  const isLearnerGroup = group.name === LEARNER_GROUP_NAME
  const canEdit = !isAdminGroup && can(PERMISSION.GROUP.UPDATE)

  const save = async ({ name, ...rest }: GroupFormValues) => {
    await mutation.mutateAsync({
      id: group.id,
      body: group.isSystem ? rest : { name, ...rest },
    })
    toast.success(`Đã lưu nhóm ${getGroupLabel(name)}`)
  }

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title={getGroupLabel(group.name)}
        description={
          isAdminGroup
            ? 'Nhóm này luôn có đủ mọi quyền, không sửa được.'
            : `${group.memberCount} thành viên. Họ nhận quyền mới ở lần đăng nhập kế tiếp.`
        }
        back={BACK}
        actions={
          canEdit && (
            <Button
              type='submit'
              form={FORM_ID}
              size='touch'
              disabled={!isDirty || isSubmitting}
            >
              {isSubmitting ? <Loader2 className='animate-spin' /> : <Check />}
              Lưu nhóm
            </Button>
          )
        }
      />

      {isLearnerGroup && (
        <Alert variant='warning'>
          <AlertDescription>
            Đây là nhóm của mọi người học, nên không thêm quyền quản trị vào
            được. Muốn ai đó làm quản trị thì chuyển họ sang nhóm khác.
          </AlertDescription>
        </Alert>
      )}

      <Form
        id={FORM_ID}
        form={form}
        onSubmit={save}
        size='touch'
        describeError={(error) =>
          describeGroupFailure(error, 'Chưa lưu được nhóm. Bạn thử lại nhé.')
        }
      >
        <div className='bg-card grid gap-4 rounded-xl border p-4 sm:grid-cols-2 sm:p-5'>
          {!group.isSystem && (
            <FormInput
              control={form.control}
              name='name'
              label='Tên nhóm'
              maxLength={GROUP_LIMITS.NAME_MAX}
              disabled={!canEdit}
            />
          )}
          <FormInput
            control={form.control}
            name='description'
            label='Dùng cho'
            maxLength={GROUP_LIMITS.DESCRIPTION_MAX}
            disabled={!canEdit}
          />
        </div>

        {permissionsQuery.isError ? (
          <ErrorState
            title='Chưa tải được danh mục quyền'
            onRetry={() => void permissionsQuery.refetch()}
          />
        ) : permissionsQuery.data ? (
          <Controller
            control={form.control}
            name='permissionIds'
            render={({ field }) => (
              <PermissionPicker
                permissions={permissionsQuery.data.data}
                value={field.value}
                onChange={field.onChange}
                disabled={!canEdit}
                canGrant={({ code }) => !isLearnerGroup && canHold([code])}
              />
            )}
          />
        ) : (
          <Skeleton className='h-80 rounded-xl' />
        )}
      </Form>
    </div>
  )
}
