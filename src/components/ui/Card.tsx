import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

type CardProps = ComponentProps<'div'> & {
  as?: 'div' | 'article' | 'section'
}

export function Card({ as: Element = 'div', className, ...props }: CardProps) {
  return (
    <Element
      className={cn('rounded-card border border-line bg-surface md:rounded-2xl', className)}
      {...props}
    />
  )
}
