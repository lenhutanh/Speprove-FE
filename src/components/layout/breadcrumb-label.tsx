'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

interface BreadcrumbLabelContextValue {
  label?: string
  setLabel: (label?: string) => void
}

const BreadcrumbLabelContext = createContext<BreadcrumbLabelContextValue>({
  setLabel: () => {},
})

export function BreadcrumbLabelProvider({ children }: { children: ReactNode }) {
  const [label, setLabel] = useState<string>()

  return (
    <BreadcrumbLabelContext.Provider value={{ label, setLabel }}>
      {children}
    </BreadcrumbLabelContext.Provider>
  )
}

export const useBreadcrumbLabelValue = () =>
  useContext(BreadcrumbLabelContext).label

export function useBreadcrumbLabel(label?: string) {
  const { setLabel } = useContext(BreadcrumbLabelContext)

  useEffect(() => {
    setLabel(label)
    return () => setLabel(undefined)
  }, [label, setLabel])
}
