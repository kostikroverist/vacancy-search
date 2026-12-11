import { Link, type LinkProps } from 'react-router'
import { cn } from '../../lib/cn'
import { ArrowLeftIcon } from './icons'

export function BackLink({ className, children, ...props }: LinkProps) {
  return (
    <Link
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm text-md/6 font-semibold text-link hover:underline focus-ring',
        className,
      )}
      {...props}
    >
      <ArrowLeftIcon size={20} />
      {children}
    </Link>
  )
}
