import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type InputProps = ComponentProps<'input'> & { icon?: ReactNode }

export function Input({ icon, className, ...props }: InputProps) {
  return (
    <div
      className={cn(
        'flex h-11 items-center gap-2 rounded-control border border-line bg-surface px-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link',
        className,
      )}
    >
      {icon && <span className="shrink-0 text-muted">{icon}</span>}
      <input
        className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
        {...props}
      />
    </div>
  )
}
