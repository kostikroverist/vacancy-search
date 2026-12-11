import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Checkbox, Input, SearchIcon, Select } from '../../components/ui'
import { useCities } from '../../queries/vacancies'
import type { VacancyFilters } from '../../types/vacancy'
import { toDraft } from './search-params'
import type { FilterDraft } from './search-params'

type VacancySearchFormProps = {
  filters: VacancyFilters
  onApply: (draft: FilterDraft) => void
}

export function VacancySearchForm({ filters, onApply }: VacancySearchFormProps) {
  const applied = toDraft(filters)
  const appliedKey = JSON.stringify(applied)
  const [draft, setDraft] = useState(applied)
  const [syncedKey, setSyncedKey] = useState(appliedKey)
  const cities = useCities()

  if (syncedKey !== appliedKey) {
    setSyncedKey(appliedKey)
    setDraft(applied)
  }

  function update(patch: Partial<FilterDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply(draft)
  }

  return (
    <form
      role="search"
      aria-label="Пошук вакансій"
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 md:flex-row md:items-center"
    >
      <Input
        icon={<SearchIcon />}
        name="q"
        value={draft.q}
        onChange={(event) => update({ q: event.target.value })}
        placeholder="Посада або компанія"
        aria-label="Посада або компанія"
        enterKeyHint="search"
        autoComplete="off"
        className="md:flex-1"
      />
      <Select
        name="city"
        value={draft.city}
        onChange={(event) => update({ city: event.target.value })}
        aria-label="Місто"
        className="md:w-50"
      >
        <option value="">Усі міста</option>
        {cities.data?.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}
          </option>
        ))}
      </Select>
      <Input
        name="salaryFrom"
        value={draft.salaryFrom}
        onChange={(event) => update({ salaryFrom: event.target.value.replace(/\D/g, '') })}
        placeholder="Зарплата від"
        aria-label="Зарплата від, грн"
        inputMode="numeric"
        maxLength={9}
        autoComplete="off"
        className="md:w-50"
      />
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-3.75">
        <Checkbox
          name="remote"
          label="Віддалено"
          checked={draft.remote}
          onChange={(event) => update({ remote: event.target.checked })}
          className="self-start md:self-auto"
        />
        <Button type="submit" className="w-full md:w-auto">
          Знайти
        </Button>
      </div>
    </form>
  )
}
