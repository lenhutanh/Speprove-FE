'use client'

import { usePathname, useRouter } from '@/i18n/navigation'
import { useSearchParams } from 'next/navigation'
import { useCallback, useMemo } from 'react'
import { z } from 'zod'

const PAGE_KEY = 'page'

export interface ValidatedSearchParams<T> {
  params: T
  setParams: (patch: Partial<T>) => void
  buildHref: (patch: Partial<T>) => string
}

export default function useValidatedSearchParams<S extends z.ZodObject>(
  schema: S,
): ValidatedSearchParams<z.output<S>> {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const keys = useMemo(() => Object.keys(schema.shape), [schema])

  const defaults = useMemo(() => {
    const parsed = schema.safeParse({})
    return (parsed.success ? parsed.data : {}) as Record<string, unknown>
  }, [schema])

  const params = useMemo(() => {
    const raw: Record<string, string> = {}
    for (const key of keys) {
      const value = searchParams.get(key)
      if (value !== null) raw[key] = value
    }

    const parsed = schema.safeParse(raw)
    if (parsed.success) {
      return parsed.data
    }

    // Drop invalid known keys so a bad query parameter never throws during render
    const sanitized = { ...raw }
    for (const issue of parsed.error.issues) {
      const badKey = issue.path[0]
      if (typeof badKey === 'string') {
        delete sanitized[badKey]
      }
    }

    const fallback = schema.safeParse(sanitized)
    return (fallback.success ? fallback.data : defaults) as z.output<S>
  }, [defaults, keys, schema, searchParams])

  const buildHref = useCallback(
    (patch: Partial<z.output<S>>) => {
      const merged: Record<string, unknown> = { ...params, ...patch }
      if (keys.includes(PAGE_KEY) && !(PAGE_KEY in patch)) {
        merged[PAGE_KEY] = defaults[PAGE_KEY]
      }

      const parsed = schema.safeParse(merged)
      const next = (parsed.success ? parsed.data : merged) as Record<
        string,
        unknown
      >

      const query = new URLSearchParams(searchParams.toString())
      for (const key of keys) {
        const value = next[key]
        const isEmptyList = Array.isArray(value) && value.length === 0
        if (
          value === undefined ||
          value === null ||
          value === '' ||
          isEmptyList ||
          value === defaults[key]
        ) {
          query.delete(key)
        } else {
          query.set(key, Array.isArray(value) ? value.join(',') : String(value))
        }
      }

      const queryString = query.toString().replace(/%2C/gi, ',')
      return queryString ? `${pathname}?${queryString}` : pathname
    },
    [defaults, keys, params, pathname, schema, searchParams],
  )

  const setParams = useCallback(
    (patch: Partial<z.output<S>>) => {
      router.replace(buildHref(patch), { scroll: false })
    },
    [buildHref, router],
  )

  return { params, setParams, buildHref }
}
