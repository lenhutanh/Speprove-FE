import { useTranslations } from 'next-intl'

export const useAccentLabel = () => {
  const t = useTranslations('voice')

  return (locale: string) => {
    const key = `accents.${locale}` as Parameters<typeof t>[0]
    return t.has(key) ? t(key) : locale
  }
}
