import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'

export async function postCoreMethod<Params extends Record<string, unknown>>(
  method: string,
  parameters: Params,
  signal?: AbortSignal,
): Promise<unknown> {
  const response = await getAjax().post({
    module: 'Core',
    method,
    parameters,
    signal,
  })

  if (isFailedApiResult(response.Result)) {
    if (shouldDisplayApiError(response.ErrorCode)) {
      showErrorByCode(response)
    }

    throw new Error('Core API request failed')
  }

  return response.Result
}
