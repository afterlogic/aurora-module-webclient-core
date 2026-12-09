import { CancelledError, QueryClient, type QueryFunctionContext } from '@tanstack/vue-query'

import { getAjax } from '@/api/ajax'
import {
  getFolderCountsGeneration,
  getPendingFolderCountChanges,
  isFolderCountsMethod,
} from '@/features/mail/utils/folderCountsSync'

async function defaultQueryFn({ queryKey, signal }: QueryFunctionContext) {
  const module = queryKey[0] as string
  const method = queryKey[1] as string
  const parameters = queryKey[2]
  const tracksFolderCounts = isFolderCountsMethod(module, method)
  const generationAtStart = tracksFolderCounts ? getFolderCountsGeneration() : 0
  const pendingAtStart = tracksFolderCounts ? getPendingFolderCountChanges() : 0
  const response = await getAjax().post({
    module,
    method,
    parameters,
    signal,
  })

  if (
    tracksFolderCounts &&
    (generationAtStart !== getFolderCountsGeneration() || pendingAtStart > 0)
  ) {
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
