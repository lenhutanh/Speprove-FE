'use client'

import { Breadcrumb } from '@/components/layout/breadcrumb'
import { useBreadcrumbLabelValue } from '@/components/layout/breadcrumb-label'
import { usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { ADMIN_EXTRA_PAGES, ADMIN_NAV_GROUPS } from './admin-nav'

const NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((group) => group.items)
const ROOT_LABEL =
  NAV_ITEMS.find((item) => item.href === route.admin)?.title ?? 'Dashboard'
const SECTIONS = [
  ...NAV_ITEMS.filter((item) => item.href !== route.admin),
  ...ADMIN_EXTRA_PAGES,
]

export function AdminBreadcrumb() {
  const pathname = usePathname()
  const label = useBreadcrumbLabelValue()
  const section = SECTIONS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  )

  const items = [
    { label: ROOT_LABEL, href: route.admin },
    ...(section ? [{ label: section.title, href: section.href }] : []),
    ...(section && pathname !== section.href && label ? [{ label }] : []),
  ]

  return (
    <Breadcrumb
      items={items.length === 1 ? [{ label: ROOT_LABEL }] : items}
      className='block min-w-0 pb-0 [&_li:last-child]:min-w-0 [&_li:not(:last-child)]:shrink-0 [&_ol]:flex-nowrap'
    />
  )
}
