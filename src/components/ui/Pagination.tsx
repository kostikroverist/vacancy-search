import { cn } from '../../lib/cn'
import { IconButton } from './IconButton'
import { ArrowLeftIcon, ArrowRightIcon } from './icons'

type PageItem = number | 'gap'

type PaginationProps = {
  page: number
  pages: number
  onPageChange: (page: number) => void
  className?: string
}

function getPageItems(page: number, pages: number): PageItem[] {
  if (pages <= 5) return Array.from({ length: pages }, (_, index) => index + 1)
  if (page <= 3) return [1, 2, 3, 'gap', pages]
  if (page >= pages - 2) return [1, 'gap', pages - 2, pages - 1, pages]
  return [1, 'gap', page, 'gap', pages]
}

export function Pagination({ page, pages, onPageChange, className }: PaginationProps) {
  if (pages <= 1) return null

  return (
    <nav aria-label="Сторінки" className={cn('flex items-center justify-center gap-1 sm:gap-2', className)}>
      <IconButton label="Попередня сторінка" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        <ArrowLeftIcon />
      </IconButton>
      {getPageItems(page, pages).map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} className="grid size-11 place-items-center text-muted" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Сторінка ${item}`}
            aria-current={item === page ? 'page' : undefined}
            onClick={() => onPageChange(item)}
            className={cn(
              'size-11 cursor-pointer rounded-control text-base text-ink transition-colors focus-ring',
              item === page ? 'border-2 border-ink bg-surface' : 'hover:bg-page',
            )}
          >
            {item}
          </button>
        ),
      )}
      <IconButton label="Наступна сторінка" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
        <ArrowRightIcon />
      </IconButton>
    </nav>
  )
}
