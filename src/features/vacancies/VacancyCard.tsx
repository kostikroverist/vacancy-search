import { Link, useLocation } from 'react-router'
import { Badge, Card, FavoriteButton, MapPinIcon, Skeleton, Tag } from '../../components/ui'
import { cn } from '../../lib/cn'
import { formatFullDate, formatLocation, formatRelativeDate, formatSalary } from '../../lib/format'
import { useToggleFavorite } from '../../queries/vacancies'
import type { Vacancy } from '../../types/vacancy'
import { CompanyLogo } from './CompanyLogo'
import { toListState } from './navigation'

const cardPadding = 'pt-4 pr-3 pb-4 pl-4 md:pt-5 md:pr-4 md:pb-5 md:pl-6'

function VacancyBadges({ vacancy, className }: { vacancy: Vacancy; className: string }) {
  if (!vacancy.isHot && !vacancy.isClosed) return null

  return (
    <div className={cn('flex-wrap gap-2', className)}>
      {vacancy.isHot && <Badge tone="hot">Гаряча</Badge>}
      {vacancy.isClosed && <Badge tone="closed">Вакансію закрито</Badge>}
    </div>
  )
}

export function VacancyCard({ vacancy }: { vacancy: Vacancy }) {
  const location = useLocation()
  const toggleFavorite = useToggleFavorite()
  const place = formatLocation(vacancy.city, vacancy.remote)
  const salary = vacancy.isClosed ? null : formatSalary(vacancy.salary)

  return (
    <Card
      as="article"
      className={cn(
        cardPadding,
        'group relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 transition-[border-color,box-shadow] hover:border-muted hover:shadow-lg hover:shadow-ink/5 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-link md:gap-x-4 md:gap-y-2',
      )}
    >
      <CompanyLogo
        name={vacancy.company.name}
        logo={vacancy.company.logo}
        colorKey={vacancy.id}
        size="card"
        className={cn('md:row-span-2', vacancy.isClosed && 'opacity-50')}
      />

      <div className="flex flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="text-base/5.5 font-semibold md:text-lg">
            <Link
              to={`/vacancies/${vacancy.id}`}
              state={toListState(location.search)}
              className={cn(
                'outline-none group-hover:underline after:absolute after:inset-0',
                vacancy.isClosed ? 'text-muted' : 'text-link',
              )}
            >
              {vacancy.title}
            </Link>
          </h2>
          <VacancyBadges vacancy={vacancy} className="hidden md:flex" />
        </div>
        <p className="text-sm text-muted">{vacancy.company.name}</p>
      </div>

      <FavoriteButton
        active={vacancy.isFavorite}
        aria-label={`Зберегти вакансію «${vacancy.title}»`}
        onClick={() => toggleFavorite.mutate({ id: vacancy.id, isFavorite: !vacancy.isFavorite })}
        className="relative z-10 md:justify-self-end"
      />

      <VacancyBadges vacancy={vacancy} className="col-span-full flex md:hidden" />

      <div className="col-span-full flex flex-col gap-3 md:col-span-1 md:col-start-2 md:row-start-2 md:gap-2">
        {(place || salary) && (
          <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:gap-x-5 md:gap-y-1">
            {place && (
              <p className="flex items-center gap-1 text-sm">
                <MapPinIcon size={16} className="shrink-0" />
                {place}
              </p>
            )}
            {salary && <p className="text-md font-semibold">{salary}</p>}
          </div>
        )}
        {vacancy.tags.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Технології">
            {vacancy.tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>
        )}
      </div>

      <time
        dateTime={vacancy.publishedAt}
        title={formatFullDate(vacancy.publishedAt)}
        className="relative z-10 col-span-full text-xs text-subtle md:col-span-1 md:col-start-3 md:row-start-2 md:self-end md:justify-self-end"
      >
        {formatRelativeDate(vacancy.publishedAt)}
      </time>
    </Card>
  )
}

export function VacancyCardSkeleton() {
  return (
    <Card className={cn(cardPadding, 'flex gap-3 md:gap-4')}>
      <Skeleton className="size-12 shrink-0 md:size-14" />
      <div className="flex flex-1 flex-col gap-3 md:gap-2">
        <Skeleton className="h-5.5 w-3/4 md:h-6.5 md:w-1/3" />
        <Skeleton className="h-4 w-1/3 md:w-1/5" />
        <Skeleton className="h-5.5 w-1/2 md:w-1/4" />
        <div className="flex gap-2">
          <Skeleton className="h-7.5 w-14 rounded-full" />
          <Skeleton className="h-7.5 w-12 rounded-full" />
          <Skeleton className="h-7.5 w-20 rounded-full" />
        </div>
      </div>
      <Skeleton className="size-11 shrink-0" />
    </Card>
  )
}
