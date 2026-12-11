import { useSearchParams } from 'react-router'
import { toQueryString } from '../../api/vacancies'
import type { VacancyFilters } from '../../types/vacancy'

export type FilterDraft = {
  q: string
  city: string
  salaryFrom: string
  remote: boolean
}

function parseInteger(value: string | null) {
  if (value === null || !/^\d+$/.test(value)) return undefined
  const number = Number(value)
  return Number.isSafeInteger(number) ? number : undefined
}

export function parseFilters(params: URLSearchParams): VacancyFilters {
  const filters: VacancyFilters = {}
  const q = params.get('q')?.trim()
  if (q) filters.q = q
  const city = parseInteger(params.get('city'))
  if (city !== undefined && city > 0) filters.city = city
  const salaryFrom = parseInteger(params.get('salaryFrom'))
  if (salaryFrom !== undefined) filters.salaryFrom = salaryFrom
  if (params.get('remote') === '1') filters.remote = true
  const page = parseInteger(params.get('page'))
  if (page !== undefined && page > 1) filters.page = page
  return filters
}

export function toDraft(filters: VacancyFilters): FilterDraft {
  return {
    q: filters.q ?? '',
    city: filters.city === undefined ? '' : String(filters.city),
    salaryFrom: filters.salaryFrom === undefined ? '' : String(filters.salaryFrom),
    remote: filters.remote ?? false,
  }
}

export function fromDraft(draft: FilterDraft): VacancyFilters {
  const filters: VacancyFilters = {}
  const q = draft.q.trim()
  if (q) filters.q = q
  const city = parseInteger(draft.city.trim())
  if (city !== undefined && city > 0) filters.city = city
  const salary = draft.salaryFrom.replace(/\s/g, '')
  const salaryFrom = parseInteger(salary)
  if (salaryFrom !== undefined) filters.salaryFrom = salaryFrom
  if (draft.remote) filters.remote = true
  return filters
}

export function useVacancyFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = parseFilters(searchParams)

  function write(next: VacancyFilters) {
    setSearchParams(new URLSearchParams(toQueryString(next)))
  }

  return {
    filters,
    applyDraft: (draft: FilterDraft) => write(fromDraft(draft)),
    setPage: (page: number) => write({ ...filters, page }),
  }
}
