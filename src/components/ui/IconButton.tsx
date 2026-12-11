import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

type IconButtonProps = ComponentProps<'button'> & { label: string }

export function IconButton({ label, className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-control text-ink transition-colors hover:bg-page focus-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent',
        className,
      )}
      {...props}
    />
  )
}
