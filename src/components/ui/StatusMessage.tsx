import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Card } from './Card'

type StatusMessageProps = Omit<ComponentProps<typeof Card>, 'title' | 'as'> & {
  title: string
  description?: string
  action?: ReactNode
  headingLevel?: 1 | 2
}

export function StatusMessage({
  title,
  description,
  action,
  headingLevel = 2,
  className,
  ...props
}: StatusMessageProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'

  return (
    <Card
      as="section"
      className={cn('flex flex-col items-center gap-3 px-6 py-10 text-center', className)}
      {...props}
    >
      <Heading className="text-lg font-semibold">{title}</Heading>
      {description && <p className="max-w-md text-md text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </Card>
  )
}
