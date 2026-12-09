import { createApiClient } from '@/api/ajax'
import { getRequestParam } from '@/commons/utils/url'

import { fetchAndApplyApplicationData } from '../utils/fetchApplicationData'

export async function loadBootstrapData(signal?: AbortSignal): Promise<void> {
  await fetchAndApplyApplicationData({
    client: createApiClient(() => getRequestParam('tenant') ?? ''),
    signal,
  })
}
