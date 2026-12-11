import type { MouseEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { getErrorMessage, isNotFound } from '../api/client'
import { BackLink, Button, Page, StatusMessage } from '../components/ui'
import { getListSearch } from '../features/vacancies/navigation'
import { VacancyDetails, VacancyDetailsSkeleton } from '../features/vacancy-details/VacancyDetails'
import { useVacancy } from '../queries/vacancies'
import { NotFoundPage } from './NotFoundPage'

function parseId(value: string | undefined) {
  if (!value || !/^[1-9]\d*$/.test(value)) return null
  const id = Number(value)
  return Number.isSafeInteger(id) ? id : null
}

export function VacancyPage() {
  const id = parseId(useParams().id)

  if (id === null) return <NotFoundPage title="Вакансію не знайдено" />

  return <VacancyContent id={id} />
}

function VacancyContent({ id }: { id: number }) {
  const { data, error, isFetching, refetch } = useVacancy(id)

  if (isNotFound(error)) return <NotFoundPage title="Вакансію не знайдено" />

  return (
    <Page className="gap-4 md:gap-6">
      <ListBackLink />
      {data ? (
        <>
          <title>{`${data.title} — Вакансії`}</title>
          <VacancyDetails vacancy={data} />
        </>
      ) : error ? (
        <StatusMessage
          title="Не вдалося завантажити вакансію"
          headingLevel={1}
          description={getErrorMessage(error)}
          action={
            <Button disabled={isFetching} onClick={() => refetch()}>
              Спробувати ще
            </Button>
          }
        />
      ) : (
        <VacancyDetailsSkeleton />
      )}
    </Page>
  )
}

function isPlainLeftClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

function ListBackLink() {
  const location = useLocation()
  const navigate = useNavigate()
  const listSearch = getListSearch(location.state)

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (listSearch === null || !isPlainLeftClick(event)) return
    event.preventDefault()
    navigate(-1)
  }

  return (
    <BackLink to={`/${listSearch ?? ''}`} onClick={handleClick} className="self-start">
      До списку вакансій
    </BackLink>
  )
}
