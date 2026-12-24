import { useMutation } from '@tanstack/vue-query'

import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'

export interface ChangeMailPasswordParameters extends Record<string, unknown> {
  AccountId: number
  CurrentPassword: string
  NewPassword: string
}

export function useChangeMailPasswordMutation() {
  return useMutation({
    async mutationFn(parameters: ChangeMailPasswordParameters) {
      const response = await getAjax().post({ module: 'Mail', method: 'ChangePassword', parameters })
      if (isFailedApiResult(response.Result)) {
        if (shouldDisplayApiError(response.ErrorCode)) {
          showErrorByCode(response)
        }
        throw new Error('Mail API request failed')
      }
      return response.Result
    },
  })
}
