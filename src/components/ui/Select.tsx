import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'
import { ChevronDownIcon } from './icons'

export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <div className={cn('relative', className)}>
      <select
        className="h-11 w-full cursor-pointer appearance-none rounded-control border border-line bg-surface pr-10 pl-3 text-base text-ink focus-ring"
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink" />
    </div>
  )
}
