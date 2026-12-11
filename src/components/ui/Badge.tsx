import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

type BadgeProps = ComponentProps<'span'> & { tone: 'hot' | 'closed' }

const tones = {
  hot: 'bg-hot-soft text-hot',
  closed: 'bg-closed-soft text-closed',
}

export function Badge({ tone, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-2xs', tones[tone], className)}
      {...props}
    />
  )
}
