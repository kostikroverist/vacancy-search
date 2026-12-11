import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

export function Page({ className, ...props }: ComponentProps<'main'>) {
  return (
    <main
      className={cn('mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:p-10', className)}
      {...props}
    />
  )
}
