import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { LucideIcon } from 'lucide-react'

interface IconTabsListProps {
  label: string
  tabs: readonly { value: string; label: string; icon: LucideIcon }[]
}

/** The sections of a full-screen page: all of them fit, also on a phone. */
export function IconTabsList({ label, tabs }: IconTabsListProps) {
  return (
    <TabsList
      variant='line'
      aria-label={label}
      className='grid w-full auto-cols-fr grid-flow-col gap-0 border-b p-0 group-data-[orientation=horizontal]/tabs:h-auto'
    >
      {tabs.map(({ value, label: name, icon: Icon }) => (
        <TabsTrigger
          key={value}
          value={value}
          className='group-data-[orientation=horizontal]/tabs:after:bg-primary min-h-15 flex-col gap-1 rounded-none px-1 text-xs group-data-[orientation=horizontal]/tabs:after:-bottom-px group-data-[orientation=horizontal]/tabs:after:h-0.75 data-[state=active]:font-bold sm:min-h-13 sm:flex-row sm:gap-2 sm:text-[15px]'
        >
          <Icon className='size-5 sm:size-4.5' />
          {name}
        </TabsTrigger>
      ))}
    </TabsList>
  )
}
