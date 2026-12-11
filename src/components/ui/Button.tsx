import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

export function Button({ className, type = 'button', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex h-11 cursor-pointer items-center justify-center rounded-control bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary/90 focus-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}
