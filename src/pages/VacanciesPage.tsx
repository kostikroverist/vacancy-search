import { getErrorMessage, isClientError } from '../api/client'
import { Button, Page, Pagination, Skeleton, StatusMessage } from '../components/ui'
import { formatResultsTitle } from '../features/vacancies/results-title'
import { toDraft, useVacancyFilters } from '../features/vacancies/search-params'
import { VacancyList, VacancyListSkeleton } from '../features/vacancies/VacancyList'
import { VacancySearchForm } from '../features/vacancies/VacancySearchForm'
import { cn } from '../lib/cn'
import { useVacancies } from '../queries/vacancies'

export function VacanciesPage() {
  const { filters, applyDraft, setPage } = useVacancyFilters()
  const { data, error, isError, isFetching, isPlaceholderData, refetch } = useVacancies(filters)
  const resetFilters = () => applyDraft(toDraft({}))

  function renderHeading() {
    if (data) return formatResultsTitle(data.total)
    if (isError) return 'Вакансії'
    return (
      <>
        <span className="sr-only">Вакансії</span>
        <Skeleton className="h-8.5 w-72 max-w-full" />
      </>
    )
  }

  function renderResults() {
    if (data && data.total === 0) {
      return (
        <StatusMessage
          title="Нічого не знайдено"
          description="Спробуйте змінити запит або прибрати частину фільтрів."
          action={
            Object.keys(filters).length > 0 && (
              <Button onClick={resetFilters}>Скинути фільтри</Button>
            )
          }
        />
      )
    }
    if (data && data.items.length === 0) {
      return (
        <StatusMessage
          title="Такої сторінки немає"
          description="Схоже, посилання застаріло: зараз результатів менше."
          action={<Button onClick={() => setPage(1)}>На першу сторінку</Button>}
        />
      )
    }
    if (data) {
      return (
        <>
          <VacancyList vacancies={data.items} />
          <Pagination page={filters.page ?? 1} pages={data.pages} onPageChange={setPage} />
        </>
      )
    }
    if (isClientError(error)) {
      return (
        <StatusMessage
          title="Не вдалося виконати пошук"
          description={error.message}
          action={<Button onClick={resetFilters}>Скинути фільтри</Button>}
        />
      )
    }
    if (isError) {
      return (
        <StatusMessage
          title="Не вдалося завантажити вакансії"
          description={getErrorMessage(error)}
          action={
            <Button onClick={() => refetch()} disabled={isFetching}>
              Спробувати ще
            </Button>
          }
        />
      )
    }
    return <VacancyListSkeleton />
  }

  return (
    <Page>
      <title>Вакансії</title>
      <h1 aria-live="polite" aria-atomic="true" className="text-3xl font-semibold">
        {renderHeading()}
      </h1>
      <VacancySearchForm filters={filters} onApply={applyDraft} />
      <div
        aria-busy={isPlaceholderData}
        className={cn('flex flex-col gap-6 transition-opacity', isPlaceholderData && 'opacity-60')}
      >
        {renderResults()}
      </div>
    </Page>
  )
}
