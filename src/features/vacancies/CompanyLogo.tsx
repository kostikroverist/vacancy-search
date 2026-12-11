import { useState } from 'react'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn'

type CompanyLogoProps = Omit<ComponentProps<'div'>, 'children'> & {
  name: string
  logo: string | null
  colorKey: number
  size: 'card' | 'details'
}

const sizes = {
  card: 'size-12 rounded-control text-xl md:size-14 md:text-2xl',
  details: 'size-14 rounded-xl text-2xl md:size-18 md:text-3xl',
}

const fallbackColors = ['bg-logo-1', 'bg-logo-2', 'bg-logo-3', 'bg-logo-4', 'bg-logo-5', 'bg-logo-6']

export function CompanyLogo({ name, logo, colorKey, size, className, ...props }: CompanyLogoProps) {
  const [failedLogo, setFailedLogo] = useState<string | null>(null)
  const showImage = logo !== null && logo !== failedLogo

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden font-semibold',
        sizes[size],
        showImage
          ? 'border border-divider bg-surface p-1'
          : cn('text-surface', fallbackColors[colorKey % fallbackColors.length]),
        className,
      )}
      {...props}
    >
      {showImage ? (
        <img
          src={logo}
          alt=""
          loading="lazy"
          onError={() => setFailedLogo(logo)}
          className="size-full rounded-sm object-contain"
        />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </div>
  )
}
