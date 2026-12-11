import type { Vacancy } from '../../types/vacancy'
import { VacancyCard, VacancyCardSkeleton } from './VacancyCard'

const SKELETON_COUNT = 4

export function VacancyList({ vacancies }: { vacancies: Vacancy[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {vacancies.map((vacancy) => (
        <li key={vacancy.id}>
          <VacancyCard vacancy={vacancy} />
        </li>
      ))}
    </ul>
  )
}

export function VacancyListSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Завантаження вакансій…</span>
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <VacancyCardSkeleton key={index} />
      ))}
    </div>
  )
}
