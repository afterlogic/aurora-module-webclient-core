import { useMutation } from '@tanstack/vue-query'

import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'
import type { ComposeUploadedFile } from '@/features/mail-compose/types/uploadedFile'

export interface SaveFilesAsTempFileSourceItem {
  Storage: string
  Path: string
  Name: string
  IsEncrypted?: boolean
}

export interface SaveFilesAsTempFilesParams {
  Files: SaveFilesAsTempFileSourceItem[]
}

function parseSaveFilesAsTempFilesResult(result: unknown): ComposeUploadedFile[] {
  if (!Array.isArray(result)) {
    return []
  }

  return result.filter((entry): entry is ComposeUploadedFile => {
    if (!entry || typeof entry !== 'object') {
      return false
    }

    const tempName = (entry as ComposeUploadedFile).TempName

    return typeof tempName === 'string' && tempName !== ''
  })
}

export async function saveFilesAsTempFiles(
  params: SaveFilesAsTempFilesParams,
  signal?: AbortSignal,
): Promise<ComposeUploadedFile[]> {
  const response = await getAjax().post({
    module: 'Files',
    method: 'SaveFilesAsTempFiles',
    parameters: params,
    signal,
  })

  if (isFailedApiResult(response.Result)) {
    if (shouldDisplayApiError(response.ErrorCode)) {
      showErrorByCode(response)
    }

    throw new Error('Files SaveFilesAsTempFiles request failed')
  }

  return parseSaveFilesAsTempFilesResult(response.Result)
}

export function useSaveFilesAsTempFilesMutation() {
  return useMutation({
    mutationFn: (params: SaveFilesAsTempFilesParams) => saveFilesAsTempFiles(params),
  })
}
