import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'
import { HeartIcon } from './icons'

type FavoriteToggleProps = Omit<ComponentProps<'button'>, 'children'> & { active: boolean }

export function FavoriteToggle({ active, className, type = 'button', ...props }: FavoriteToggleProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border px-4 py-2.5 text-md/6 font-semibold transition-colors focus-ring disabled:cursor-not-allowed disabled:opacity-50',
        active ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink hover:bg-page',
        className,
      )}
      {...props}
    >
      <HeartIcon filled={active} />
      {active ? 'Збережено' : 'Зберегти'}
    </button>
  )
}
