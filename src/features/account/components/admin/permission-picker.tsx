'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { cn } from 'cn'
import type { ReactNode } from 'react'
import type { Permission } from '../../group.type'

interface PermissionPickerProps {
  permissions: Permission[]
  value: string[]
  onChange: (value: string[]) => void
  disabled?: boolean
  canGrant: (permission: Permission) => boolean
}

const groupBySection = (permissions: Permission[]) => {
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

/** One card per section. Its title ticks the whole section. */
export function PermissionPicker({
  permissions,
  value,
  onChange,
  disabled = false,
  canGrant,
}: PermissionPickerProps) {
  const selected = new Set(value)
  /** A permission that nobody may add here can still be taken away */
  const isLocked = (permission: Permission) =>
    disabled || (!selected.has(permission.id) && !canGrant(permission))

  const toggle = (ids: string[], checked: boolean) => {
    const next = new Set(selected)
    ids.forEach((id) => (checked ? next.add(id) : next.delete(id)))
    onChange([...next])
  }

  return (
    <div className='grid items-start gap-4 sm:grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]'>
      {groupBySection(permissions).map(([sectionId, { name, items }]) => {
        const ids = items.map(({ id }) => id)
        const chosen = ids.filter((id) => selected.has(id)).length

        return (
          <section
            key={sectionId}
            aria-label={name}
            className='bg-card rounded-xl border p-4 sm:p-5'
          >
            <PermissionCheckbox
              id={`section-${sectionId}`}
              className='pb-1 text-[17px] font-bold'
              checked={
                chosen > 0 && chosen < ids.length ? 'indeterminate' : chosen > 0
              }
              disabled={items.some(isLocked)}
              onChange={(checked) => toggle(ids, checked)}
            >
              {name}
            </PermissionCheckbox>
            {items.map((permission) => (
              <PermissionCheckbox
                key={permission.id}
                id={permission.id}
                className='text-[15px]'
                checked={selected.has(permission.id)}
                disabled={isLocked(permission)}
                onChange={(checked) => toggle([permission.id], checked)}
              >
                {permission.name}
              </PermissionCheckbox>
            ))}
          </section>
        )
      })}
    </div>
  )
}

interface PermissionCheckboxProps {
  id: string
  checked: boolean | 'indeterminate'
  disabled: boolean
  onChange: (checked: boolean) => void
  className?: string
  children: ReactNode
}

function PermissionCheckbox({
  id,
  checked,
  disabled,
  onChange,
  className,
  children,
}: PermissionCheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex min-h-10 items-center gap-2.5',
        disabled ? 'text-muted-foreground' : 'cursor-pointer',
        className,
      )}
    >
      <Checkbox
        id={id}
        className='size-5'
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onChange(next === true)}
      />
      {children}
    </label>
  )
}
