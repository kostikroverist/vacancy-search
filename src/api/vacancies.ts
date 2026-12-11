import type { City, Vacancy, VacancyFilters, VacancyList } from '../types/vacancy'
import { request } from './client'

export function toQueryString(filters: VacancyFilters) {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.city !== undefined) params.set('city', String(filters.city))
  if (filters.salaryFrom !== undefined) params.set('salaryFrom', String(filters.salaryFrom))
  if (filters.remote) params.set('remote', '1')
  if (filters.page !== undefined && filters.page > 1) params.set('page', String(filters.page))
  const query = params.toString()
  return query ? `?${query}` : ''
}

export function getVacancies(filters: VacancyFilters, signal?: AbortSignal) {
  return request<VacancyList>(`/vacancies${toQueryString(filters)}`, { signal })
}

export function getVacancy(id: number, signal?: AbortSignal) {
  return request<Vacancy>(`/vacancies/${id}`, { signal })
}

export function getCities(signal?: AbortSignal) {
  return request<City[]>('/cities', { signal })
}

export function addFavorite(id: number) {
  return request<void>(`/favorites/${id}`, { method: 'POST' })
}

export function removeFavorite(id: number) {
  return request<void>(`/favorites/${id}`, { method: 'DELETE' })
}
