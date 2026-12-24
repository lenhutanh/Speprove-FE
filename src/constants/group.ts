export const ADMIN_GROUP_NAME = 'Admin'

/** The group of every learner. A learner with a permission would become staff. */
export const LEARNER_GROUP_NAME = 'User'

const SYSTEM_GROUP_LABEL: Record<string, string> = {
  [ADMIN_GROUP_NAME]: 'Quản trị viên',
  [LEARNER_GROUP_NAME]: 'Người học',
}

export const getGroupLabel = (name: string) => SYSTEM_GROUP_LABEL[name] ?? name
