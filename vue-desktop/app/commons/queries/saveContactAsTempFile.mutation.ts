import { useMutation } from '@tanstack/vue-query'

import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'
import type { ComposeUploadedFile } from '@/features/mail-compose/types/uploadedFile'

export interface SaveContactAsTempFileParams {
  UUID: string
  FileName: string
}

function parseSaveContactAsTempFileResult(result: unknown): ComposeUploadedFile | null {
  if (!result || typeof result !== 'object') {
    return null
  }

  const tempName = (result as ComposeUploadedFile).TempName

  if (typeof tempName !== 'string' || tempName === '') {
    return null
  }

  return result as ComposeUploadedFile
}

export async function saveContactAsTempFile(
  params: SaveContactAsTempFileParams,
  signal?: AbortSignal,
): Promise<ComposeUploadedFile> {
  const response = await getAjax().post({
    module: 'Contacts',
    method: 'SaveContactAsTempFile',
    parameters: params,
    signal,
  })

  if (isFailedApiResult(response.Result)) {
    if (shouldDisplayApiError(response.ErrorCode)) {
      showErrorByCode(response)
    }

    throw new Error('Contacts SaveContactAsTempFile request failed')
  }

  const parsed = parseSaveContactAsTempFileResult(response.Result)

  if (!parsed) {
    throw new Error('Contacts SaveContactAsTempFile returned invalid data')
  }

  return parsed
}

export function useSaveContactAsTempFileMutation() {
  return useMutation({
    mutationFn: (params: SaveContactAsTempFileParams) => saveContactAsTempFile(params),
  })
}
