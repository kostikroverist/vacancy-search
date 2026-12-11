export type ListLocationState = {
  listSearch: string
}

export function toListState(search: string): ListLocationState {
  return { listSearch: search }
}

export function getListSearch(state: unknown): string | null {
  if (typeof state !== 'object' || state === null || !('listSearch' in state)) return null
  return typeof state.listSearch === 'string' ? state.listSearch : null
}
