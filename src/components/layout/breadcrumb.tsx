import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Breadcrumb as OriginBreadcrumb,
} from '@/components/ui/breadcrumb'
import { Link } from '@/i18n/navigation'
import { cn } from 'cn'
import { Fragment } from 'react'

type BreadcrumbItemType = {
  label: React.ReactNode
  href?: string
}

export function Breadcrumb({
  items,
  className,
}: {
  items: BreadcrumbItemType[]
  className?: string
}) {
  return (
    <OriginBreadcrumb className={cn('hidden pt-0 pb-4 md:block', className)}>
      <BreadcrumbList>
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <Fragment key={index}>
              <BreadcrumbItem>
                {item.href && !isLast ? (
                  <BreadcrumbLink asChild>
                    <Link href={item.href}>{item.label}</Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className='truncate'>
                    {item.label}
                  </BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </OriginBreadcrumb>
  )
}
