import { createStore, del, get, set } from 'idb-keyval'
import type { PersistedClient } from '@tanstack/query-persist-client-core'
import { persistQueryClient, type Persister } from '@tanstack/query-persist-client-core'

import { localStorage } from '@/commons/utils/storages'

const DISABLE_QUERY_CACHE_KEY = 'disableQueryCache'

function isQueryCacheDisabled(): boolean {
  return localStorage.getItem(DISABLE_QUERY_CACHE_KEY) !== null
}

const idbStore = createStore('aurora-app-db', 'query-cache')

const indexedDBPersister: Persister = {
  persistClient: async (client) => {
    await set('vueQueryClient', client, idbStore)
  },
  restoreClient: async () => {
    return await get<PersistedClient>('vueQueryClient', idbStore)
  },
  removeClient: async () => {
    await del('vueQueryClient', idbStore)
  },
}

export async function setupQueryPersistence(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  queryClient: any,
): Promise<void> {
  if (!import.meta.env.DEV || isQueryCacheDisabled()) {
    return
  }

  // persistQueryClient handles both restore (on mount) and persist (on cache changes).
  // It returns [unsubscribe, restorePromise] — await restorePromise to wait for the
  // cache to be loaded from IndexedDB before the app renders.
  const [, restore] = persistQueryClient({
    queryClient,
    persister: indexedDBPersister,
    maxAge: 1000 * 60 * 10, // 10 minutes
  })

  try {
    await restore
  } catch {
    // Silently ignore restore errors — the app still works without cache
  }
}
