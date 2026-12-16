type LabeledOption<T extends string = string> = {
  readonly label: string
  readonly value: T
}

export const getOptionLabel = <T extends string>(
  options: readonly LabeledOption<T>[] | Record<string, LabeledOption<T>>,
  value?: string | null,
): string => {
  if (!value) return ''
  const list = Array.isArray(options) ? options : Object.values(options)
  return list.find((opt) => opt.value === value)?.label ?? value
}
