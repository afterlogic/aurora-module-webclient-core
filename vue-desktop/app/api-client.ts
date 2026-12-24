import { CancelledError, QueryClient, type QueryFunctionContext } from '@tanstack/vue-query'

import { getAjax } from '@/api/ajax'
import { desktopModules } from '@/commons/desktopModules'

async function defaultQueryFn({ queryKey, signal }: QueryFunctionContext) {
  const module = queryKey[0] as string
  const method = queryKey[1] as string
  const parameters = queryKey[2]
  const responseChecks = desktopModules.flatMap(({ queryResponseIsStale }) =>
    queryResponseIsStale?.(module, method) ?? [],
  )
  const response = await getAjax().post({
    module,
    method,
    parameters,
    signal,
  })

  if (responseChecks.some((check) => check())) {
    const current = queryClient.getQueryData(queryKey)

    if (current !== undefined) {
      return current
    }

    throw new CancelledError({ silent: true })
  }

  return response.Result
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: defaultQueryFn,
      staleTime: 1000 * 60 * 10, // 10 minutes — data stays fresh within the persistence window
      gcTime: 1000 * 60 * 10, // 10 minutes — keeps cached data for persistence restore
    },
  },
})
