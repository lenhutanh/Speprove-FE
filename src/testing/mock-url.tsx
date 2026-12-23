import { useMemo, useSyncExternalStore, type ReactNode } from 'react'

let query = ''
const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Sets the address of the page under test, for example `/forecast?part=2`. */
export function openUrl(url: string) {
  query = url.split('?')[1] ?? ''
  listeners.forEach((listener) => listener())
}

export const currentQuery = () => new URLSearchParams(query)

/** Stands in for `next/navigation` together with {@link mockNavigation}. */
export function useMockSearchParams() {
  const current = useSyncExternalStore(subscribe, () => query)
  return useMemo(() => new URLSearchParams(current), [current])
}

export const mockNavigation = {
  Link: ({
    href,
    children,
    ...props
  }: {
    href: string
    children: ReactNode
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => '/',
  useRouter: () => ({ push: openUrl, replace: openUrl }),
}
