'use client'

import { Checkbox } from '@/components/ui/checkbox'
import type { Permission } from '../../group.type'

interface PermissionPickerProps {
  permissions: Permission[]
  value: string[]
  onChange: (value: string[]) => void
  disabled?: boolean
  canGrant: (permission: Permission) => boolean
}

const groupByPermissionGroup = (permissions: Permission[]) => {
  const groups = new Map<string, { name: string; items: Permission[] }>()
  for (const permission of permissions) {
    const group = groups.get(permission.group.id) ?? {
      name: permission.group.name,
      items: [],
    }
    group.items.push(permission)
    groups.set(permission.group.id, group)
  }
  return [...groups.entries()]
}

export function PermissionPicker({
  permissions,
  value,
  onChange,
  disabled = false,
  canGrant,
}: PermissionPickerProps) {
  const selected = new Set(value)

  const toggle = (ids: string[], checked: boolean) => {
    const next = new Set(selected)
    ids.forEach((id) => (checked ? next.add(id) : next.delete(id)))
    onChange([...next])
  }

  return (
    <div className='space-y-3'>
      {groupByPermissionGroup(permissions).map(([groupId, group]) => {
        const ids = group.items.map((permission) => permission.id)
        const chosen = ids.filter((id) => selected.has(id)).length
        const headerLocked =
          disabled ||
          group.items.some(
            (permission) =>
              !selected.has(permission.id) && !canGrant(permission),
          )
        const headerId = `permission-group-${groupId}`

        return (
          <section key={groupId} className='border-border rounded-lg border'>
            <label
              htmlFor={headerId}
              className='bg-muted flex cursor-pointer items-center gap-2 rounded-t-lg px-3 py-2 text-sm font-medium'
            >
              <Checkbox
                id={headerId}
                disabled={headerLocked}
                checked={
                  chosen === ids.length
                    ? true
                    : chosen > 0
                      ? 'indeterminate'
                      : false
                }
                onCheckedChange={(checked) => toggle(ids, checked === true)}
              />
              {group.name}
            </label>
            <div className='grid gap-3 p-3 sm:grid-cols-2'>
              {group.items.map((permission) => (
                <label
                  key={permission.id}
                  htmlFor={permission.id}
                  className='flex cursor-pointer items-center gap-2 text-sm'
                  title={permission.description}
                >
                  <Checkbox
                    id={permission.id}
                    disabled={
                      disabled ||
                      (!selected.has(permission.id) && !canGrant(permission))
                    }
                    checked={selected.has(permission.id)}
                    onCheckedChange={(checked) =>
                      toggle([permission.id], checked === true)
                    }
                  />
                  {permission.name}
                </label>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
