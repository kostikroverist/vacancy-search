import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { isNotFound, isRetryable } from '../api/client'

function logError(error: Error) {
  if (!isNotFound(error)) console.error(error)
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: logError }),
  mutationCache: new MutationCache({ onError: logError }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => failureCount < 2 && isRetryable(error),
    },
  },
})
