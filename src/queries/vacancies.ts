import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { addFavorite, getCities, getVacancies, getVacancy, removeFavorite } from '../api/vacancies'
import type { Vacancy, VacancyFilters, VacancyList } from '../types/vacancy'

export const vacancyKeys = {
  all: ['vacancies'] as const,
  lists: () => [...vacancyKeys.all, 'list'] as const,
  list: (filters: VacancyFilters) => [...vacancyKeys.lists(), filters] as const,
  details: () => [...vacancyKeys.all, 'detail'] as const,
  detail: (id: number) => [...vacancyKeys.details(), id] as const,
}

export const cityKeys = {
  all: ['cities'] as const,
}

const favoriteMutationKey = ['favorite'] as const

export function useVacancies(filters: VacancyFilters) {
  return useQuery({
    queryKey: vacancyKeys.list(filters),
    queryFn: ({ signal }) => getVacancies(filters, signal),
    placeholderData: keepPreviousData,
  })
}

export function useVacancy(id: number) {
  const queryClient = useQueryClient()

  return useQuery<Vacancy>({
    queryKey: vacancyKeys.detail(id),
    queryFn: ({ signal }) => getVacancy(id, signal),
    placeholderData: () =>
      queryClient
        .getQueriesData<VacancyList>({ queryKey: vacancyKeys.lists() })
        .flatMap(([, list]) => list?.items ?? [])
        .find((vacancy) => vacancy.id === id),
  })
}

export function useCities() {
  return useQuery({
    queryKey: cityKeys.all,
    queryFn: ({ signal }) => getCities(signal),
    staleTime: Infinity,
  })
}

type FavoriteVariables = {
  id: number
  isFavorite: boolean
}

export function useToggleFavorite() {
  const queryClient = useQueryClient()

  function setFavorite(id: number, isFavorite: boolean) {
    queryClient.setQueriesData<VacancyList>({ queryKey: vacancyKeys.lists() }, (list) =>
      list && {
        ...list,
        items: list.items.map((vacancy) => (vacancy.id === id ? { ...vacancy, isFavorite } : vacancy)),
      },
    )
    queryClient.setQueryData<Vacancy>(vacancyKeys.detail(id), (vacancy) =>
      vacancy && { ...vacancy, isFavorite },
    )
  }

  return useMutation({
    mutationKey: favoriteMutationKey,
    scope: { id: 'favorite' },
    mutationFn: ({ id, isFavorite }: FavoriteVariables) =>
      isFavorite ? addFavorite(id) : removeFavorite(id),
    onMutate: async ({ id, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: vacancyKeys.all })
      setFavorite(id, isFavorite)
    },
    onSuccess: (_data, { id, isFavorite }) => {
      const options = { id: `favorite-${id}` }
      if (isFavorite) toast.success('Вакансію збережено', options)
      else toast.warning('Вакансію прибрано зі збережених', options)
    },
    onError: (_error, { id, isFavorite }) => {
      setFavorite(id, !isFavorite)
      toast.error(
        isFavorite
          ? 'Не вдалося зберегти вакансію. Спробуйте ще раз'
          : 'Не вдалося прибрати вакансію зі збережених. Спробуйте ще раз',
        { id: `favorite-${id}` },
      )
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: favoriteMutationKey }) === 1) {
        return queryClient.invalidateQueries({ queryKey: vacancyKeys.all })
      }
    },
  })
}
