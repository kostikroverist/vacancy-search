import type { ReactNode } from 'react'
import { Badge, Card, FavoriteToggle, MapPinIcon, Skeleton, Tag } from '../../components/ui'
import { cn } from '../../lib/cn'
import { formatFullDate, formatLocation, formatSalary } from '../../lib/format'
import { useToggleFavorite } from '../../queries/vacancies'
import type { Vacancy } from '../../types/vacancy'
import { CompanyLogo } from '../vacancies/CompanyLogo'

const cardLayout = 'flex flex-col gap-5 p-5 md:gap-6 md:p-8'

export function VacancyDetails({ vacancy }: { vacancy: Vacancy }) {
  const toggleFavorite = useToggleFavorite()
  const location = formatLocation(vacancy.city, vacancy.remote)
  const salary = vacancy.isClosed ? null : formatSalary(vacancy.salary)
  const paragraphs = vacancy.description
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  return (
    <Card as="article" className={cardLayout}>
      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
        <div className="flex min-w-0 items-start gap-4">
          <CompanyLogo
            name={vacancy.company.name}
            logo={vacancy.company.logo}
            colorKey={vacancy.id}
            size="details"
            className={cn(vacancy.isClosed && 'opacity-50')}
          />
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1
              className={cn(
                'text-2xl font-semibold wrap-break-word md:text-3xl',
                vacancy.isClosed && 'text-muted',
              )}
            >
              {vacancy.title}
            </h1>
            <p className="text-md text-muted md:text-base/5.5">{vacancy.company.name}</p>
            {(vacancy.isHot || vacancy.isClosed) && (
              <div className="flex flex-wrap gap-2">
                {vacancy.isHot && <Badge tone="hot">Гаряча</Badge>}
                {vacancy.isClosed && <Badge tone="closed">Вакансію закрито</Badge>}
              </div>
            )}
          </div>
        </div>
        <FavoriteToggle
          active={vacancy.isFavorite}
          onClick={() => toggleFavorite.mutate({ id: vacancy.id, isFavorite: !vacancy.isFavorite })}
          className="w-full shrink-0 md:w-auto"
        />
      </header>

      <hr className="border-divider" />

      <dl className="flex flex-col gap-4 md:flex-row md:flex-wrap md:gap-x-12">
        {location && (
          <Fact label="Місто">
            <span className="inline-flex items-center gap-1">
              <MapPinIcon size={16} className="shrink-0" />
              {location}
            </span>
          </Fact>
        )}
        {salary && <Fact label="Зарплата">{salary}</Fact>}
        <Fact label="Опубліковано">
          <time dateTime={vacancy.publishedAt}>{formatFullDate(vacancy.publishedAt)}</time>
        </Fact>
      </dl>

      {vacancy.tags.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Технології">
          {vacancy.tags.map((tag) => (
            <li key={tag}>
              <Tag>{tag}</Tag>
            </li>
          ))}
        </ul>
      )}

      {paragraphs.length > 0 && (
        <>
          <hr className="border-divider" />
          <section className="flex max-w-190 flex-col gap-3" aria-labelledby="vacancy-description">
            <h2 id="vacancy-description" className="text-xl font-semibold">
              Опис вакансії
            </h2>
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="text-base/6.5">
                {paragraph}
              </p>
            ))}
          </section>
        </>
      )}
    </Card>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-2xs/4.5 text-muted">{label}</dt>
      <dd className="text-md font-semibold">{children}</dd>
    </div>
  )
}

export function VacancyDetailsSkeleton() {
  return (
    <Card className={cardLayout} role="status" aria-busy="true">
      <span className="sr-only">Завантаження вакансії…</span>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
        <div className="flex flex-1 items-start gap-4">
          <Skeleton className="size-14 shrink-0 rounded-xl md:size-18" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-7 w-full max-w-md md:h-8.5" />
            <Skeleton className="h-5.5 w-40" />
          </div>
        </div>
        <Skeleton className="h-11 w-full shrink-0 md:w-32" />
      </div>
      <hr className="border-divider" />
      <div className="flex flex-col gap-4 md:flex-row md:gap-12">
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex flex-col gap-0.5">
            <Skeleton className="h-4.5 w-20" />
            <Skeleton className="h-5.5 w-36" />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-7.5 w-20 rounded-full" />
        ))}
      </div>
      <hr className="border-divider" />
      <div className="flex max-w-190 flex-col gap-3">
        <Skeleton className="h-7 w-48" />
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-19.5 w-full" />
        ))}
      </div>
    </Card>
  )
}
