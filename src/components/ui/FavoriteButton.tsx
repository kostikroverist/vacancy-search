import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'
import { IconButton } from './IconButton'
import { HeartIcon } from './icons'

type FavoriteButtonProps = Omit<ComponentProps<'button'>, 'children'> & { active: boolean }

export function FavoriteButton({ active, className, ...props }: FavoriteButtonProps) {
  return (
    <IconButton
      label="Зберегти вакансію"
      aria-pressed={active}
      className={cn(active && 'text-primary', className)}
      {...props}
    >
      <HeartIcon filled={active} />
    </IconButton>
  )
}
