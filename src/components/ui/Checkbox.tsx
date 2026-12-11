import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'
import { CheckIcon } from './icons'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & { label: string }

export function Checkbox({ label, className, ...props }: CheckboxProps) {
  return (
    <label className={cn('inline-flex h-11 cursor-pointer items-center gap-2 text-base text-ink', className)}>
      <span className="grid shrink-0 place-items-center">
        <input
          type="checkbox"
          className="peer col-start-1 row-start-1 size-5 cursor-pointer appearance-none rounded-[5px] border border-line bg-surface checked:border-primary checked:bg-primary focus-ring"
          {...props}
        />
        <CheckIcon
          size={14}
          className="pointer-events-none col-start-1 row-start-1 text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      {label}
    </label>
  )
}
