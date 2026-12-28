import { CONTENT_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { usePermission } from '@/hooks'
import { NO_THEME, NO_THEME_LABEL } from '../question-bank.constants'
import { useThemeOverviewQuery } from '../question-bank.query'
import type { ThemeRef, ThemeType } from '../question-bank.type'

const NONE = { value: NO_THEME, label: NO_THEME_LABEL }

const toOption = ({ id, name, status }: ThemeType) => ({
  value: id,
  label: status === CONTENT_STATUS.ACTIVE ? name : `${name} (đang ẩn)`,
})

/** The themes to filter by and to choose from, for an account that may read them. */
export const useThemeOptions = (current?: ThemeRef | null) => {
  const { can } = usePermission()
  const canChoose = can(PERMISSION.THEME.LIST)
  const { data } = useThemeOverviewQuery(canChoose)
  const themes = data?.data?.themes ?? []
  // A hidden theme stays only where it is already set
  const choices = themes.filter(
    ({ id, status }) => status === CONTENT_STATUS.ACTIVE || id === current?.id,
  )
  // The field names the current theme before the list is there
  const missing =
    current && !choices.some(({ id }) => id === current.id)
      ? [{ value: current.id, label: current.name }]
      : []

  return {
    canChoose,
    filterOptions: [NONE, ...themes.map(toOption)],
    formOptions: [NONE, ...missing, ...choices.map(toOption)],
    codeOf: (id: string) => themes.find((theme) => theme.id === id)?.slug,
  }
}
