export type City = {
  id: number
  name: string
}

export type Salary = {
  from?: number
  to?: number
}

export type Vacancy = {
  id: number
  title: string
  company: {
    name: string
    logo: string | null
  }
  city: City | null
  salary: Salary | null
  remote: boolean
  tags: string[]
  description: string
  publishedAt: string
  isHot: boolean
  isClosed: boolean
  isFavorite: boolean
}

export type VacancyFilters = {
  q?: string
  city?: number
  salaryFrom?: number
  remote?: boolean
  page?: number
}

export type VacancyList = {
  items: Vacancy[]
  total: number
  page: number
  pages: number
}
