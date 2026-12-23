import { describe, expect, it } from 'vitest'
import { permissionGroupSchema, permissionSchema } from './permission.schema'

const valid = {
  code: 'REPORT:VIEW',
  name: 'Xem báo cáo',
  description: '',
  permissionGroupId: 'g1',
}

describe('permissionSchema', () => {
  it('accepts an upper case RESOURCE:ACTION code', () => {
    expect(permissionSchema.safeParse(valid).success).toBe(true)
  })

  it.each(['report:view', 'REPORT', 'REPORT:', ':VIEW', 'REPORT VIEW:ALL'])(
    'rejects the code "%s"',
    (code) => {
      expect(permissionSchema.safeParse({ ...valid, code }).success).toBe(false)
    },
  )

  it('needs a name of at least 3 characters and a permission group', () => {
    expect(permissionSchema.safeParse({ ...valid, name: 'ab' }).success).toBe(
      false,
    )
    expect(
      permissionSchema.safeParse({ ...valid, permissionGroupId: '' }).success,
    ).toBe(false)
  })
})

describe('permissionGroupSchema', () => {
  it('needs a name of 3 to 50 characters', () => {
    expect(permissionGroupSchema.safeParse({ name: 'ab' }).success).toBe(false)
    expect(permissionGroupSchema.safeParse({ name: 'Báo cáo' }).success).toBe(
      true,
    )
    expect(
      permissionGroupSchema.safeParse({ name: 'a'.repeat(51) }).success,
    ).toBe(false)
  })
})
