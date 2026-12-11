import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

export function Tag({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full bg-page px-2 py-1 text-sm text-ink', className)}
      {...props}
    />
  )
}
